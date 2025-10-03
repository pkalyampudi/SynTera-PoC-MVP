
// components/PersonaGenerator.tsx
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, User, Brain, Target } from 'lucide-react';

interface PersonaFormData {
  demographics: {
    ageRange: string;
    gender: string;
    location: string;
    income: string;
    education: string;
  };
  psychographics: {
    interests: string[];
    values: string[];
    lifestyle: string;
  };
  context: string;
}

export function PersonaGenerator() {
  const [formData, setFormData] = useState<PersonaFormData>({
    demographics: {
      ageRange: '',
      gender: '',
      location: '',
      income: '',
      education: ''
    },
    psychographics: {
      interests: [],
      values: [],
      lifestyle: ''
    },
    context: ''
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPersona, setGeneratedPersona] = useState(null);

  const handleGenerate = async () => {
    setIsGenerating(true);

    try {
      const response = await fetch('/api/personas/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        const persona = await response.json();
        setGeneratedPersona(persona);
      }
    } catch (error) {
      console.error('Error generating persona:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          AI Persona Generator
        </h1>
        <p className="text-gray-600">
          Create detailed synthetic consumer personas in seconds
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Demographics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder="Age Range (e.g., 25-35)"
              value={formData.demographics.ageRange}
              onChange={(e) => setFormData({
                ...formData,
                demographics: {
                  ...formData.demographics,
                  ageRange: e.target.value
                }
              })}
            />

            <Input
              placeholder="Gender"
              value={formData.demographics.gender}
              onChange={(e) => setFormData({
                ...formData,
                demographics: {
                  ...formData.demographics,
                  gender: e.target.value
                }
              })}
            />

            <Input
              placeholder="Location"
              value={formData.demographics.location}
              onChange={(e) => setFormData({
                ...formData,
                demographics: {
                  ...formData.demographics,
                  location: e.target.value
                }
              })}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              Psychographics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Key interests and hobbies..."
              className="h-24"
              value={formData.psychographics.lifestyle}
              onChange={(e) => setFormData({
                ...formData,
                psychographics: {
                  ...formData.psychographics,
                  lifestyle: e.target.value
                }
              })}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Research Context
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="What is this persona for? (e.g., Testing new mobile app for fitness tracking)"
            className="h-20"
            value={formData.context}
            onChange={(e) => setFormData({
              ...formData,
              context: e.target.value
            })}
          />
        </CardContent>
      </Card>

      <div className="text-center">
        <Button
          onClick={handleGenerate}
          disabled={isGenerating}
          className="px-8 py-2"
        >
          {isGenerating ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating Persona...
            </>
          ) : (
            'Generate AI Persona'
          )}
        </Button>
      </div>

      {generatedPersona && (
        <Card className="border-green-200">
          <CardHeader>
            <CardTitle className="text-green-800">
              Generated Persona: {generatedPersona.name}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold text-gray-700 mb-2">Demographics</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>Age: {generatedPersona.age_min}-{generatedPersona.age_max}</li>
                  <li>Gender: {generatedPersona.gender}</li>
                  <li>Location: {generatedPersona.location}</li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-gray-700 mb-2">Key Traits</h4>
                <div className="text-sm text-gray-600">
                  {JSON.stringify(generatedPersona.traits, null, 2)}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
