// src/components/ProfileTypeSelector.tsx
import { Card, Form } from 'react-bootstrap';

interface ProfileTypeSelectorProps {
  onProfileTypeChange: (type: string) => void;
  selectedType: string;
}

export default function ProfileTypeSelector({ onProfileTypeChange, selectedType }: ProfileTypeSelectorProps) {
  const profileTypes = [
    { label: 'Gamer Profile', value: 'gamer' },
    { label: 'Developer Profile', value: 'developer' },
    { label: 'Google Play Listing', value: 'google_play' },
  ];

  return (
    <Card>
      <Card.Body>
        <Card.Title className="mb-3">Select Output Type</Card.Title>
        <div className="d-flex flex-wrap gap-3">
          {profileTypes.map((type) => (
            <Form.Check
              key={type.value}
              type="radio"
              id={`profile-type-${type.value}`}
              label={type.label}
              value={type.value}
              checked={selectedType === type.value}
              onChange={(e) => onProfileTypeChange(e.target.value)}
              name="profileTypeRadio"
              inline
            />
          ))}
        </div>
      </Card.Body>
    </Card>
  );
}