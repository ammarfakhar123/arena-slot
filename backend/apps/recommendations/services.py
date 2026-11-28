import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from apps.bookings.models import Booking
from apps.follows.models import Follow
from apps.grounds.models import Ground
from .models import Recommendation


class RecommendationService:
    """Content + history-based ground recommendation service with explicit cold-start fallback."""

    @classmethod
    def get_recommendations(cls, user=None, limit: int = 6):
        approved_grounds = list(
            Ground.objects.filter(
                approval_status=Ground.ApprovalStatus.APPROVED,
                is_active=True,
            )
            .select_related("owner")
            .prefetch_related("ground_sports__sport", "images", "followers")
        )
        if not approved_grounds:
            return [], "fallback", "No approved grounds available yet."

        # Build feature text per ground for scikit-learn TF-IDF similarity
        rows = []
        for g in approved_grounds:
            sports = " ".join(gs.sport.name for gs in g.ground_sports.all())
            facilities = " ".join(g.facilities or [])
            rows.append(
                {
                    "ground": g,
                    "id": g.id,
                    "city": (g.city or "").lower(),
                    "sports": sports.lower(),
                    "min_price": float(g.starting_price or 0),
                    "rating": float(g.average_rating or 0),
                    "reviews": int(g.review_count or 0),
                    "text": f"{g.city} {g.area} {g.venue_type} {sports} {facilities}".lower(),
                }
            )
        df = pd.DataFrame(rows)

        is_personalized = False
        user_profile_tokens = []
        target_avg_price = None
        booked_ground_ids = set()
        followed_ground_ids = set()

        if user and user.is_authenticated and user.role == "player":
            if user.city:
                user_profile_tokens.append(user.city.lower())
            if user.preferred_sport:
                user_profile_tokens.append(user.preferred_sport.lower())

            past_bookings = list(
                Booking.objects.filter(
                    player=user,
                    status__in=[Booking.Status.CONFIRMED, Booking.Status.COMPLETED],
                ).select_related("ground", "sport")
            )
            follows = list(
                Follow.objects.filter(player=user).select_related("ground").prefetch_related("ground__ground_sports__sport")
            )

            for b in past_bookings:
                booked_ground_ids.add(b.ground_id)
                user_profile_tokens.extend([b.ground.city.lower(), b.ground.area.lower(), b.sport.name.lower()])
            if past_bookings:
                target_avg_price = sum(float(b.total_amount) for b in past_bookings) / len(past_bookings)

            for f in follows:
                followed_ground_ids.add(f.ground_id)
                user_profile_tokens.extend([f.ground.city.lower(), f.ground.area.lower()])
                for gs in f.ground.ground_sports.all():
                    user_profile_tokens.append(gs.sport.name.lower())

            is_personalized = bool(past_bookings or follows or user.preferred_sport or user.city)

        if not is_personalized:
            # Rule-based fallback: sort strictly by real DB rating + review count
            df["score"] = df["rating"] * 2.0 + (df["reviews"].clip(upper=20) * 0.1)
            df = df.sort_values(by=["score", "rating"], ascending=False).head(limit)
            results = [
                {
                    "ground": row["ground"],
                    "score": round(float(row["score"]), 3),
                    "reason": "Top-rated approved venue on ArenaSlot (basic directory ranking).",
                }
                for _, row in df.iterrows()
            ]
            return (
                results,
                "fallback",
                "Showing top-rated approved grounds (insufficient personal history for personalized ML ranking).",
            )

        corpus = df["text"].tolist() + [" ".join(user_profile_tokens)]
        vectorizer = TfidfVectorizer()
        matrix = vectorizer.fit_transform(corpus)
        sim_scores = cosine_similarity(matrix[-1:], matrix[:-1]).flatten()

        scored_items = []
        for idx, row in df.iterrows():
            sim = float(sim_scores[idx])
            rating_bonus = float(row["rating"]) * 0.15
            follow_bonus = 0.25 if row["id"] in followed_ground_ids else 0.0
            price_bonus = 0.0
            if target_avg_price and row["min_price"] > 0:
                diff_ratio = abs(row["min_price"] - target_avg_price) / max(target_avg_price, 1.0)
                price_bonus = max(0.0, 0.25 * (1.0 - min(diff_ratio, 1.0)))

            total_score = round(sim + rating_bonus + follow_bonus + price_bonus, 3)

            reasons = []
            if user.city and row["city"] == user.city.lower():
                reasons.append(f"in {user.city}")
            if user.preferred_sport and user.preferred_sport.lower() in row["sports"]:
                reasons.append(f"offers {user.preferred_sport}")
            if row["id"] in followed_ground_ids:
                reasons.append("followed ground")
            elif row["id"] in booked_ground_ids:
                reasons.append("similar to your past bookings")
            if not reasons:
                reasons.append("matches your sports & price profile")

            scored_items.append(
                {
                    "ground": row["ground"],
                    "score": total_score,
                    "reason": "Recommended: " + ", ".join(reasons),
                }
            )

        scored_items.sort(key=lambda x: x["score"], reverse=True)
        top_items = scored_items[:limit]

        if user and user.is_authenticated and user.role == "player":
            Recommendation.objects.filter(player=user).delete()
            Recommendation.objects.bulk_create(
                [
                    Recommendation(
                        player=user,
                        ground=item["ground"],
                        score=item["score"],
                        reason=item["reason"][:255],
                        mode="personalized",
                    )
                    for item in top_items
                ]
            )

        return (
            top_items,
            "personalized",
            "Personalized using your preferred sport, location, price history, and followed grounds.",
        )
