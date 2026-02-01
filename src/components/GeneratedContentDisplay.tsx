// src/components/GeneratedContentDisplay.tsx
import { Card, Spinner } from 'react-bootstrap';

interface GeneratedContentDisplayProps {
  content: string;
  loading: boolean;
}

export default function GeneratedContentDisplay({ content, loading }: GeneratedContentDisplayProps) {
  return (
    <Card>
      <Card.Body>
        <Card.Title>Generated Content</Card.Title>
        <Card.Text as="div">
          {loading ? (
            <div className="text-center">
              <Spinner animation="border" role="status" className="mb-2">
                <span className="visually-hidden">Loading...</span>
              </Spinner>
              <p>Generating your story/profile...</p>
            </div>
          ) : content ? (
            <p style={{ whiteSpace: 'pre-wrap' }}>{content}</p>
          ) : (
            <p className="text-muted">Your AI-generated story/profile will appear here.</p>
          )}
        </Card.Text>
      </Card.Body>
    </Card>
  );
}