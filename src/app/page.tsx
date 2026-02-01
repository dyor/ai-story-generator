"use client";
// src/app/page.tsx
import { useState, useCallback, useEffect } from 'react';
import ImageUploader from '../components/ImageUploader';
import ProfileTypeSelector from '../components/ProfileTypeSelector';
import GeneratedContentDisplay from '../components/GeneratedContentDisplay';
import { Container, Row, Col, Button, Alert } from 'react-bootstrap';

export default function Home() {
  const [uploadedImages, setUploadedImages] = useState<File[]>([]);
  const [selectedProfileType, setSelectedProfileType] = useState<string>('');
  const [generatedContent, setGeneratedContent] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [clearImageUploader, setClearImageUploader] = useState<boolean>(false);

  const [goldStandardImages, setGoldStandardImages] = useState<File[]>([]);

  useEffect(() => {
    if (clearImageUploader) {
      setClearImageUploader(false); // Reset the trigger after it has been used
    }
  }, [clearImageUploader]);

  const handleImagesSelected = useCallback((images: File[]) => {
    setUploadedImages(images);
    setError(null); // Clear errors when new images are selected
  }, []);

  const handleGoldStandardImagesSelected = useCallback((images: File[]) => {
    setGoldStandardImages(images);
    setError(null);
  }, []);

  const handleProfileTypeChange = useCallback((type: string) => {
    setSelectedProfileType(type);
    setError(null); // Clear errors when profile type changes
  }, []);

  const handleGenerateStory = async () => {
    if (uploadedImages.length === 0) {
      setError('Please upload at least one image.');
      return;
    }
    if (!selectedProfileType) {
      setError('Please select a profile/story type.');
      return;
    }

    setLoading(true);
    setError(null);
    setGeneratedContent('');

    try {
      const imagePromises = uploadedImages.map((file) => {
        return new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      });

      const goldStandardImagePromises = goldStandardImages.map((file) => {
        return new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      });

      const base64Images = await Promise.all(imagePromises);
      const base64GoldStandardImages = await Promise.all(goldStandardImagePromises);

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          images: base64Images,
          goldStandardImages: base64GoldStandardImages,
          profileType: selectedProfileType,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Something went wrong on the server.');
      }

      const data = await response.json();
      setGeneratedContent(data.content);
    } catch (err: any) {
      setError(err.message || 'Failed to generate content. Please try again.');
      console.error('Generation error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClearAll = useCallback(() => {
    setUploadedImages([]);
    setGoldStandardImages([]);
    setSelectedProfileType('');
    setGeneratedContent('');
    setLoading(false);
    setError(null);
    setClearImageUploader(true); // Trigger ImageUploader to clear its state
  }, []);

  let yourPicturesTitle = "Upload Your Pictures";
  if (selectedProfileType === "gamer" || selectedProfileType === "developer") {
    yourPicturesTitle = "Your Pictures";
  } else if (selectedProfileType === "google_play") {
    yourPicturesTitle = "Your App Screenshots";
  }

  return (
    <Container className="my-5">
      <Row className="text-center mb-4">
        <Col>
          <h1>AI Story Generator</h1>
          <p className="lead">Upload your pictures, let AI generate insights, and create unique stories or profiles!</p>
        </Col>
      </Row>

      {error && <Alert variant="danger">{error}</Alert>}

      {/* Row 1: Profile Type Selector */}
      <Row className="mb-4">
        <Col>
          <ProfileTypeSelector onProfileTypeChange={handleProfileTypeChange} selectedType={selectedProfileType} />
        </Col>
      </Row>

      {/* Row 2: Your Pictures Image Uploader */}
      <Row className="mb-4">
        <Col>
          <ImageUploader onImagesSelected={handleImagesSelected} clearTrigger={clearImageUploader} title={yourPicturesTitle} id="image-uploader-your-pictures" />
        </Col>
      </Row>

      {/* Row 3: Gold Standard Pictures Image Uploader */}
      <Row className="mb-4">
        <Col>
          <ImageUploader onImagesSelected={handleGoldStandardImagesSelected} clearTrigger={clearImageUploader} title="Gold Standard Pictures (Optional)" id="image-uploader-gold-standard" />
        </Col>
      </Row>

      <Row className="text-center mb-4">
        <Col>
          <Button variant="primary" size="lg" onClick={handleGenerateStory} disabled={loading} className="me-2">
            {loading ? 'Generating...' : 'Generate Story'}
          </Button>
          <Button variant="secondary" size="lg" onClick={handleClearAll} disabled={loading}>
            Clear All
          </Button>
        </Col>
      </Row>

      <Row>
        <Col>
          <GeneratedContentDisplay content={generatedContent} loading={loading} />
        </Col>
      </Row>
    </Container>
  );
}