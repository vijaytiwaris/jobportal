// Interview Modal Component - For scheduling/editing interviews

import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { Interview, CreateInterviewData, UpdateInterviewData, InterviewType } from '@/types/providers';
import { interviewService } from '@/services/interviewService';
import { companyService } from '@/services/companyService';
import Button from '@/components/common/Button';
import toast from 'react-hot-toast';
import './InterviewModal.css';

interface InterviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  applicationId: string;
  interview?: Interview | null;
  onSuccess: () => void;
}

const InterviewModal: React.FC<InterviewModalProps> = ({
  isOpen,
  onClose,
  applicationId,
  interview,
  onSuccess,
}) => {
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<CreateInterviewData>({
    applicationId,
    interviewType: 'video',
    interviewRound: 1,
    scheduledAt: '',
    durationMinutes: 60,
    meetingLink: '',
    meetingPassword: '',
    location: '',
    interviewerIds: [],
    notes: '',
  });
  const [availableInterviewers, setAvailableInterviewers] = useState<Array<{ id: string; name: string; email: string }>>([]);
  const [selectedInterviewers, setSelectedInterviewers] = useState<string[]>([]);

  const { user } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (isOpen) {
      fetchAvailableInterviewers();
    }
  }, [isOpen]);

  useEffect(() => {
    if (interview) {
      setFormData({
        applicationId: interview.applicationId,
        interviewType: interview.interviewType,
        interviewRound: interview.interviewRound,
        scheduledAt: new Date(interview.scheduledAt).toISOString().slice(0, 16),
        durationMinutes: interview.durationMinutes,
        meetingLink: interview.meetingLink || '',
        meetingPassword: interview.meetingPassword || '',
        location: interview.location || '',
        interviewerIds: interview.interviewerIds || [],
        notes: interview.notes || '',
      });
      setSelectedInterviewers(interview.interviewerIds || []);
    } else {
      // Reset form for new interview
      const now = new Date();
      now.setHours(now.getHours() + 24); // Default to 24 hours from now
      setFormData({
        applicationId,
        interviewType: 'video',
        interviewRound: 1,
        scheduledAt: now.toISOString().slice(0, 16),
        durationMinutes: 60,
        meetingLink: '',
        meetingPassword: '',
        location: '',
        interviewerIds: [],
        notes: '',
      });
      // Default to current user as interviewer
      if (user?.id) {
        setSelectedInterviewers([user.id]);
        setFormData(prev => ({ ...prev, interviewerIds: [user.id] }));
      }
    }
  }, [interview, applicationId, isOpen, user]);

  const fetchAvailableInterviewers = async () => {
    try {
      // For now, we'll use the current user as the only interviewer
      // In a full implementation, you'd fetch company employees/team members
      if (user?.id) {
        const firstName = user.firstName || '';
        const lastName = user.lastName || '';
        const fullName = `${firstName} ${lastName}`.trim();
        setAvailableInterviewers([
          {
            id: user.id,
            name: fullName || user.email || 'You',
            email: user.email || '',
          },
        ]);
      }
    } catch (error) {
      console.error('Failed to fetch interviewers:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.scheduledAt) {
      toast.error('Please select a date and time for the interview');
      return;
    }

    try {
      setSaving(true);
      let response;

      if (interview) {
        // Update existing interview
        const updateData: UpdateInterviewData = {
          interviewType: formData.interviewType,
          interviewRound: formData.interviewRound,
          scheduledAt: new Date(formData.scheduledAt).toISOString(),
          durationMinutes: formData.durationMinutes,
          meetingLink: formData.meetingLink || undefined,
          meetingPassword: formData.meetingPassword || undefined,
          location: formData.location || undefined,
          interviewerIds: selectedInterviewers.length > 0 ? selectedInterviewers : undefined,
          notes: formData.notes || undefined,
        };
        response = await interviewService.updateInterview(interview.id, updateData);
      } else {
        // Create new interview
        response = await interviewService.scheduleInterview({
          ...formData,
          scheduledAt: new Date(formData.scheduledAt).toISOString(),
          interviewerIds: selectedInterviewers.length > 0 ? selectedInterviewers : undefined,
        });
      }

      if (response.success) {
        toast.success(interview ? 'Interview updated successfully' : 'Interview scheduled successfully');
        onSuccess();
        onClose();
      } else {
        toast.error(response.message || 'Failed to save interview');
      }
    } catch (error: any) {
      toast.error('Failed to save interview');
      console.error('Error saving interview:', error);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="interview-modal-overlay" onClick={onClose}>
      <div className="interview-modal" onClick={(e) => e.stopPropagation()}>
        <div className="interview-modal-header">
          <h2>{interview ? 'Edit Interview' : 'Schedule Interview'}</h2>
          <button className="interview-modal-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit} className="interview-modal-form">
          <div className="interview-modal-form-row">
            <div className="interview-modal-form-group">
              <label>
                Interview Type <span style={{ color: 'red' }}>*</span>
                <select
                  value={formData.interviewType}
                  onChange={(e) => setFormData({ ...formData, interviewType: e.target.value as InterviewType })}
                  required
                >
                  <option value="video">Video Call</option>
                  <option value="phone">Phone Call</option>
                  <option value="in_person">In Person</option>
                  <option value="online_test">Online Test</option>
                  <option value="assessment">Assessment</option>
                </select>
              </label>
            </div>

            <div className="interview-modal-form-group">
              <label>
                Interview Round
                <input
                  type="number"
                  min="1"
                  value={formData.interviewRound || 1}
                  onChange={(e) => setFormData({ ...formData, interviewRound: parseInt(e.target.value) || 1 })}
                />
              </label>
            </div>
          </div>

          <div className="interview-modal-form-row">
            <div className="interview-modal-form-group">
              <label>
                Scheduled Date & Time <span style={{ color: 'red' }}>*</span>
                <input
                  type="datetime-local"
                  value={formData.scheduledAt}
                  onChange={(e) => setFormData({ ...formData, scheduledAt: e.target.value })}
                  required
                />
              </label>
            </div>

            <div className="interview-modal-form-group">
              <label>
                Duration (minutes)
                <input
                  type="number"
                  min="15"
                  step="15"
                  value={formData.durationMinutes || 60}
                  onChange={(e) => setFormData({ ...formData, durationMinutes: parseInt(e.target.value) || 60 })}
                />
              </label>
            </div>
          </div>

          {formData.interviewType === 'video' && (
            <>
              <div className="interview-modal-form-group">
                <label>
                  Meeting Link
                  <input
                    type="url"
                    value={formData.meetingLink || ''}
                    onChange={(e) => setFormData({ ...formData, meetingLink: e.target.value })}
                    placeholder="https://meet.google.com/..."
                  />
                  <small style={{ color: '#6b7280', fontSize: '0.75rem' }}>
                    Leave empty to auto-generate
                  </small>
                </label>
              </div>

              <div className="interview-modal-form-group">
                <label>
                  Meeting Password
                  <input
                    type="text"
                    value={formData.meetingPassword || ''}
                    onChange={(e) => setFormData({ ...formData, meetingPassword: e.target.value })}
                    placeholder="Optional"
                  />
                </label>
              </div>
            </>
          )}

          {formData.interviewType === 'in_person' && (
            <div className="interview-modal-form-group">
              <label>
                Location <span style={{ color: 'red' }}>*</span>
                <input
                  type="text"
                  value={formData.location || ''}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Office address or meeting location"
                  required={formData.interviewType === 'in_person'}
                />
              </label>
            </div>
          )}

          <div className="interview-modal-form-group">
            <label>
              Interviewers
              <div className="interview-modal-interviewers">
                {availableInterviewers.map((interviewer) => (
                  <label key={interviewer.id} className="interview-modal-interviewer-checkbox">
                    <input
                      type="checkbox"
                      checked={selectedInterviewers.includes(interviewer.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedInterviewers([...selectedInterviewers, interviewer.id]);
                        } else {
                          setSelectedInterviewers(selectedInterviewers.filter(id => id !== interviewer.id));
                        }
                      }}
                    />
                    <span>{interviewer.name} ({interviewer.email})</span>
                  </label>
                ))}
                {availableInterviewers.length === 0 && (
                  <p style={{ fontSize: '0.875rem', color: '#6b7280', fontStyle: 'italic' }}>
                    No interviewers available. You will be added as the default interviewer.
                  </p>
                )}
              </div>
            </label>
          </div>

          <div className="interview-modal-form-group">
            <label>
              Notes
              <textarea
                value={formData.notes || ''}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
                placeholder="Additional instructions or notes for the candidate"
              />
            </label>
          </div>

          <div className="interview-modal-actions">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={saving}
            >
              {saving ? 'Saving...' : interview ? 'Update Interview' : 'Schedule Interview'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InterviewModal;

