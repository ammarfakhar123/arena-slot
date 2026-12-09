from django.contrib.auth import get_user_model
from rest_framework import generics, permissions
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser

from ..serializers import UserSerializer

User = get_user_model()


class MeView(generics.RetrieveUpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_object(self):
        return self.request.user

    def perform_update(self, serializer):
        user = serializer.save()
        # Keep the Official ArenaSlot brand account synced when Admin updates ArenaSlot's avatar or cover photo
        if user.role == User.Role.ADMIN:
            updates = {}
            if user.avatar and "avatar" in self.request.FILES:
                updates["avatar"] = user.avatar.name
            if user.cover_photo and "cover_photo" in self.request.FILES:
                updates["cover_photo"] = user.cover_photo.name
            if updates:
                User.objects.filter(is_official=True).exclude(pk=user.pk).update(**updates)
