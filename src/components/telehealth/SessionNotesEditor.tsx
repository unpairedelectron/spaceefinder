'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  FileText,
  Save,
  Lock,
  Clock,
  CheckCircle,
  AlertTriangle,
  Loader2
} from 'lucide-react';

interface SessionNotesEditorProps {
  sessionId: string;
  isProvider: boolean;
  initialNotes?: string;
  onSave?: (notes: string) => void;
}

export default function SessionNotesEditor({
  sessionId,
  isProvider,
  initialNotes = '',
  onSave
}: SessionNotesEditorProps) {
  const [notes, setNotes] = useState(initialNotes);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isEncrypted, setIsEncrypted] = useState(true);
  
  const MAX_CHARS = 10000;

  useEffect(() => {
    // Load existing notes
    fetchNotes();
  }, [sessionId]);

  useEffect(() => {
    // Auto-save every 30 seconds if there are changes
    if (!isProvider) return; // Only providers can edit notes

    const interval = setInterval(() => {
      if (notes !== initialNotes && !isSaving) {
        handleSave();
      }
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [notes, initialNotes, isSaving, isProvider]);

  const fetchNotes = async () => {
    try {
      const response = await fetch(`/api/telehealth/session/${sessionId}/notes`);
      if (!response.ok) throw new Error('Failed to fetch notes');
      
      const data = await response.json();
      if (data.notes) {
        setNotes(data.notes);
        setLastSaved(new Date(data.updated_at));
      }
    } catch (error) {
      console.error('Error fetching notes:', error);
    }
  };

  const handleSave = useCallback(async () => {
    if (!isProvider) {
      setSaveError('Only providers can edit session notes');
      return;
    }

    if (notes.trim() === initialNotes.trim()) {
      return; // No changes to save
    }

    try {
      setIsSaving(true);
      setSaveError(null);

      const response = await fetch(`/api/telehealth/session/${sessionId}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notes: notes.trim(),
          encrypted: true, // Always encrypt notes
        }),
      });

      if (!response.ok) throw new Error('Failed to save notes');

      const data = await response.json();
      setLastSaved(new Date());
      
      if (onSave) {
        onSave(notes);
      }

      // Track note update in analytics
      await fetch('/api/analytics/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_type: 'session_notes_updated',
          metadata: { session_id: sessionId },
        }),
      });

    } catch (error) {
      console.error('Error saving notes:', error);
      setSaveError('Failed to save notes. Please try again.');
    } finally {
      setIsSaving(false);
    }
  }, [sessionId, notes, initialNotes, isProvider, onSave]);

  const handleManualSave = () => {
    handleSave();
  };

  const getCharacterCountColor = () => {
    const percentage = (notes.length / MAX_CHARS) * 100;
    if (percentage >= 90) return 'text-red-600';
    if (percentage >= 75) return 'text-yellow-600';
    return 'text-gray-600';
  };

  const formatLastSaved = () => {
    if (!lastSaved) return 'Never';
    
    const now = new Date();
    const diff = now.getTime() - lastSaved.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    
    if (minutes < 1) return 'Just now';
    if (minutes === 1) return '1 minute ago';
    if (minutes < 60) return `${minutes} minutes ago`;
    
    return lastSaved.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  if (!isProvider) {
    return (
      <Card className="border-l-4 border-l-yellow-500">
        <CardContent className="pt-6 text-center">
          <Lock className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Provider Only</h3>
          <p className="text-gray-600">
            Session notes can only be viewed and edited by healthcare providers
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="pt-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900">Session Notes</h3>
            {isEncrypted && (
              <Badge className="bg-green-100 text-green-800 border-green-300">
                <Lock className="w-3 h-3 mr-1" />
                Encrypted
              </Badge>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            {/* Last Saved */}
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Clock className="w-4 h-4" />
              <span>Last saved: {formatLastSaved()}</span>
            </div>
            
            {/* Save Status */}
            {isSaving && (
              <Badge className="bg-blue-100 text-blue-800 border-blue-300">
                <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                Saving...
              </Badge>
            )}
            
            {!isSaving && lastSaved && (
              <Badge className="bg-green-100 text-green-800 border-green-300">
                <CheckCircle className="w-3 h-3 mr-1" />
                Saved
              </Badge>
            )}
          </div>
        </div>

        {/* Save Error */}
        {saveError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              {saveError}
            </p>
          </div>
        )}

        {/* Editor */}
        <div className="space-y-3">
          <textarea
            value={notes}
            onChange={(e) => {
              if (e.target.value.length <= MAX_CHARS) {
                setNotes(e.target.value);
              }
            }}
            placeholder="Enter clinical notes, observations, treatment plan, and any relevant information about this session..."
            className="w-full h-96 px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none font-mono text-sm"
          />
          
          {/* Footer */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 text-sm">
              {/* Character Count */}
              <span className={`font-medium ${getCharacterCountColor()}`}>
                {notes.length.toLocaleString()} / {MAX_CHARS.toLocaleString()} characters
              </span>
              
              {/* Auto-save Indicator */}
              <span className="text-gray-900">
                Auto-saves every 30 seconds
              </span>
            </div>
            
            {/* Manual Save Button */}
            <button
              onClick={handleManualSave}
              disabled={isSaving || notes.trim() === initialNotes.trim()}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              {isSaving ? 'Saving...' : 'Save Now'}
            </button>
          </div>
        </div>

        {/* Info Box */}
        <Card className="mt-6 border-l-4 border-l-blue-500">
          <CardContent className="pt-4 pb-4">
            <h4 className="font-semibold text-gray-900 mb-2">Session Notes Guidelines</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Notes are encrypted at rest using AES-256-GCM encryption</li>
              <li>• Auto-save occurs every 30 seconds to prevent data loss</li>
              <li>• Include diagnosis, treatment plan, observations, and follow-up actions</li>
              <li>• Notes are part of the patient's medical record and comply with HIPAA</li>
              <li>• Use professional, objective language appropriate for medical documentation</li>
              <li>• Document any prescriptions, referrals, or recommended tests</li>
            </ul>
          </CardContent>
        </Card>

        {/* Encryption Status */}
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md">
          <p className="text-sm text-green-800 flex items-center gap-2">
            <Lock className="w-4 h-4" />
            <strong>Secure:</strong> All session notes are encrypted and stored securely in compliance with HIPAA regulations.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
