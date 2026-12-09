import ImageGallery from '../../components/marketplace/ImageGallery';

export default function GroundGallerySection({ images, groundName }) {
  return (
    <div className="container" style={{ paddingTop: '1.5rem' }}>
      <ImageGallery images={images} groundName={groundName} />
    </div>
  );
}
