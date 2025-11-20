import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';

interface CardFormData {
  title: string;
  description: string;
  totalStamps: number;
  reward: string;
  primaryColor?: string;
  secondaryColor?: string;
  backgroundColor?: string;
  validUntil?: string;
}

export default function CreateCard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState<CardFormData>({
    title: '',
    description: '',
    totalStamps: 10,
    reward: '',
    primaryColor: '#3B82F6',
    secondaryColor: '#1E40AF',
    backgroundColor: '#FFFFFF',
    validUntil: ''
  });

  const createCardMutation = useMutation({
    mutationFn: async (data: CardFormData) => {
      const response = await api.post('/cards', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cards'] });
      navigate('/merchant/cards');
    },
    onError: (error: any) => {
      console.error('Error creating card:', error);
      alert('Failed to create card. Please try again.');
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.totalStamps || !formData.reward) {
      alert('Please fill in all required fields');
      return;
    }

    if (formData.totalStamps < 1 || formData.totalStamps > 20) {
      alert('Total stamps must be between 1 and 20');
      return;
    }

    createCardMutation.mutate(formData);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'totalStamps' ? parseInt(value) || 0 : value
    }));
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Create New Loyalty Card</h1>
        <p className="text-gray-600">Design your digital stamp card with QR code for customers to scan.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Form Section */}
        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="title">Card Title *</Label>
              <Input
                id="title"
                name="title"
                type="text"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="e.g., Coffee Shop Loyalty Card"
                required
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Brief description of your loyalty program"
                rows={3}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="totalStamps">Total Stamps Required *</Label>
                <Input
                  id="totalStamps"
                  name="totalStamps"
                  type="number"
                  min="1"
                  max="20"
                  value={formData.totalStamps}
                  onChange={handleInputChange}
                  required
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="reward">Reward *</Label>
                <Input
                  id="reward"
                  name="reward"
                  type="text"
                  value={formData.reward}
                  onChange={handleInputChange}
                  placeholder="e.g., Free Coffee"
                  required
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="validUntil">Valid Until (Optional)</Label>
              <Input
                id="validUntil"
                name="validUntil"
                type="date"
                value={formData.validUntil}
                onChange={handleInputChange}
                className="mt-1"
              />
            </div>

            {/* Color Customization */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Card Design</h3>
              
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="primaryColor">Primary Color</Label>
                  <div className="flex items-center mt-1">
                    <Input
                      id="primaryColor"
                      name="primaryColor"
                      type="color"
                      value={formData.primaryColor}
                      onChange={handleInputChange}
                      className="w-12 h-10 p-1 border border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-600">{formData.primaryColor}</span>
                  </div>
                </div>

                <div>
                  <Label htmlFor="secondaryColor">Secondary Color</Label>
                  <div className="flex items-center mt-1">
                    <Input
                      id="secondaryColor"
                      name="secondaryColor"
                      type="color"
                      value={formData.secondaryColor}
                      onChange={handleInputChange}
                      className="w-12 h-10 p-1 border border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-600">{formData.secondaryColor}</span>
                  </div>
                </div>

                <div>
                  <Label htmlFor="backgroundColor">Background Color</Label>
                  <div className="flex items-center mt-1">
                    <Input
                      id="backgroundColor"
                      name="backgroundColor"
                      type="color"
                      value={formData.backgroundColor}
                      onChange={handleInputChange}
                      className="w-12 h-10 p-1 border border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-600">{formData.backgroundColor}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <Button
                type="submit"
                disabled={createCardMutation.isPending}
                className="flex-1"
              >
                {createCardMutation.isPending ? 'Creating...' : 'Create Card'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/merchant/cards')}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>

        {/* Preview Section */}
        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Card Preview</h3>
            <div 
              className="rounded-lg p-6 border-2 border-dashed border-gray-300 min-h-[200px]"
              style={{ backgroundColor: formData.backgroundColor }}
            >
              <div className="text-center">
                <h4 
                  className="text-xl font-bold mb-2"
                  style={{ color: formData.primaryColor }}
                >
                  {formData.title || 'Card Title'}
                </h4>
                <p 
                  className="text-sm mb-4"
                  style={{ color: formData.secondaryColor }}
                >
                  {formData.description || 'Card description will appear here'}
                </p>
                
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700">
                    Collect {formData.totalStamps} stamps to get:
                  </p>
                  <p 
                    className="text-lg font-bold"
                    style={{ color: formData.primaryColor }}
                  >
                    {formData.reward || 'Your Reward'}
                  </p>
                </div>

                <div className="flex justify-center space-x-2 mb-4">
                  {Array.from({ length: Math.min(formData.totalStamps, 10) }).map((_, index) => (
                    <div
                      key={index}
                      className="w-6 h-6 rounded-full border-2"
                      style={{ 
                        borderColor: formData.primaryColor,
                        backgroundColor: index < 2 ? formData.primaryColor : 'transparent'
                      }}
                    />
                  ))}
                </div>

                <div className="bg-white rounded-lg p-4 border-2 border-gray-200">
                  <p className="text-xs text-gray-500 mb-2">QR Code will be generated here</p>
                  <div className="w-24 h-24 mx-auto bg-gray-100 rounded flex items-center justify-center">
                    <span className="text-gray-400 text-xs">QR</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-2">How it works:</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Customers scan the QR code to collect stamps</li>
              <li>• After {formData.totalStamps} stamps, they get {formData.reward}</li>
              <li>• Track all activity in your dashboard</li>
              <li>• QR codes are unique and secure</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}