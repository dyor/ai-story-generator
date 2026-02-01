// src/components/ImageUploader.tsx
import { useState, useCallback, ChangeEvent, DragEvent, useEffect } from 'react';
import { Card, Form, Row, Col, Image, Button } from 'react-bootstrap';

interface ImageUploaderProps {
  onImagesSelected: (images: File[]) => void;
  clearTrigger: boolean; // New prop to trigger clearing of images
  title: string;
  id: string;
}

export default function ImageUploader({ onImagesSelected, clearTrigger, title, id }: ImageUploaderProps) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  useEffect(() => {
    if (clearTrigger) {
      setSelectedFiles([]);
      setImagePreviews([]);
      // Important: Also call onImagesSelected to clear images in parent state
      onImagesSelected([]);
    }
  }, [clearTrigger, onImagesSelected]);

  const handleFiles = useCallback((files: FileList) => {
    const newFiles = Array.from(files);
    setSelectedFiles((prev) => [...prev, ...newFiles]);

    const newPreviews: string[] = [];
    newFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        newPreviews.push(reader.result as string);
        if (newPreviews.length === newFiles.length) {
          setImagePreviews((prev) => [...prev, ...newPreviews]);
        }
      };
      reader.readAsDataURL(file);
    });
    onImagesSelected([...selectedFiles, ...newFiles]);
  }, [selectedFiles, onImagesSelected]);

  const handleFileChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      handleFiles(event.target.files);
      // Clear the input value so that the same file can be selected again
      event.target.value = '';
    }
  }, [handleFiles]);

  const handleDrop = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
      handleFiles(event.dataTransfer.files);
      event.dataTransfer.clearData();
    }
  }, [handleFiles]);

  const handleDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  }, []);

  const handleRemoveImage = useCallback((index: number) => {
    const updatedFiles = selectedFiles.filter((_, i) => i !== index);
    const updatedPreviews = imagePreviews.filter((_, i) => i !== index);
    setSelectedFiles(updatedFiles);
    setImagePreviews(updatedPreviews);
    onImagesSelected(updatedFiles);
  }, [selectedFiles, imagePreviews, onImagesSelected]);

  return (
    <Card>
      <Card.Body>
        <Card.Title>{title}</Card.Title>
        <div
          className="border border-2 border-dashed rounded p-3 text-center mb-3"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          style={{ cursor: 'pointer' }}
          onClick={() => document.getElementById(id)?.click()}
        >
          <p className="text-muted mb-0">Drag & drop images here, or click to select files.</p>
          <Form.Control
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileChange}
            className="d-none"
            id={id}
          />
        </div>

        {imagePreviews.length > 0 && (
          <div className="mt-3">
            <h6 className="mb-2">Selected Images:</h6>
            <Row>
              {imagePreviews.map((preview, index) => (
                <Col xs={6} md={4} lg={3} key={index} className="mb-3">
                  <div className="position-relative">
                    <Image src={preview} alt={`preview-${index}`} fluid rounded />
                    <Button
                      variant="danger"
                      size="sm"
                      className="position-absolute top-0 end-0 m-1"
                      onClick={(e) => {
                        e.stopPropagation(); // Prevent re-triggering file input click
                        handleRemoveImage(index);
                      }}
                    >
                      &times;
                    </Button>
                  </div>
                </Col>
              ))}
            </Row>
          </div>
        )}
      </Card.Body>
    </Card>
  );
}