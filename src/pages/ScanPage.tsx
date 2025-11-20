import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Badge } from '../../components/ui/badge';

interface ScanResult {
  message: string;
  stamp: any;
  card: {
    title: string;
    currentStamps: number;
    totalStamps: number;
    isComplete: boolean;
  };
  customer: {
    id: string;
    email?: string;
    phone?: string;
    firstName?: string;
    lastName?: string;
  };
}

export default function ScanPage() {
  const navigate = useNavigate();
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [customerInfo, setCustomerInfo] = useState({
    email: '',
    phone: ''
  });
  const [qrCodeInput, setQrCodeInput] = useState('');

  const processQRCode = async (qrCode: string) => {
    setLoading(true);
    setError('');

    try {
      // Validate customer info
      if (!customerInfo.email && !customerInfo.phone) {
        setError('Please enter your email or phone number.');
        setLoading(false);
        return;
      }

      const response = await api.post('/stamps/scan', {
        qrCode,
        customerEmail: customerInfo.email || undefined,
        customerPhone: customerInfo.phone || undefined,
        location: 'Customer Scan',
        notes: 'Scanned via mobile device'
      });

      setScanResult(response.data);
      
      // Show success animation or sound
      if (response.data.card.isComplete) {
        // Play completion sound or show celebration
        console.log('🎉 Card completed!');
      }

    } catch (err: any) {
      console.error('QR Code processing error:', err);
      
      if (err.response?.data?.error === 'Card already completed') {
        setError('This card is already complete! Please redeem your reward.');
      } else if (err.response?.data?.error === 'Invalid QR code') {
        setError('Invalid QR code. Please scan a valid PerkyCard QR code.');
      } else if (err.response?.data?.error === 'Card has expired') {
        setError('This card has expired. Please contact the merchant.');
      } else if (err.response?.data?.error === 'Card is no longer active') {
        setError('This card is no longer active. Please contact the merchant.');
      } else {
        setError(err.response?.data?.error || 'Failed to process QR code. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleManualSubmit = () => {
    if (!qrCodeInput.trim()) {
      setError('Please enter a QR code.');
      return;
    }
    
    if (!customerInfo.email && !customerInfo.phone) {
      setError('Please enter your email or phone number.');
      return;
    }
    
    processQRCode(qrCodeInput.trim());
  };

  const resetScan = () => {
    setScanResult(null);
    setError('');
    setQrCodeInput('');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Scan QR Code</h1>
          <p className="text-gray-600">Enter a merchant's QR code to collect stamps</p>
        </div>

        {!scanResult ? (
          <Card className="p-6 mb-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email (optional)"
                  value={customerInfo.email}
                  onChange={(e) => setCustomerInfo(prev => ({ ...prev, email: e.target.value }))}
                  disabled={loading}
                />
              </div>
              
              <div className="text-center text-gray-500">OR</div>
              
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="Enter your phone (optional)"
                  value={customerInfo.phone}
                  onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
                  disabled={loading}
                />
              </div>

              <div className="text-center text-gray-500">OR</div>

              <div>
                <Label htmlFor="qrCode">QR Code</Label>
                <Input
                  id="qrCode"
                  type="text"
                  placeholder="Enter the QR code manually"
                  value={qrCodeInput}
                  onChange={(e) => setQrCodeInput(e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>

            {error && (
              <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-md">
                {error}
              </div>
            )}

            <div className="mt-6">
              <Button 
                onClick={handleManualSubmit} 
                disabled={loading || (!customerInfo.email && !customerInfo.phone) || !qrCodeInput.trim()}
                className="w-full"
              >
                {loading ? 'Processing...' : 'Submit QR Code'}
              </Button>
            </div>
          </Card>
        ) : (
          <Card className="p-6 mb-6">
            <div className="text-center">
              <div className="mb-4">
                {scanResult.card.isComplete ? (
                  <div className="text-6xl mb-2">🎉</div>
                ) : (
                  <div className="text-6xl mb-2">✅</div>
                )}
              </div>
              
              <h2 className="text-2xl font-bold text-green-600 mb-2">
                {scanResult.card.isComplete ? 'Card Completed!' : 'Stamp Added!'}
              </h2>
              
              <p className="text-gray-600 mb-4">
                {scanResult.card.title}
              </p>
              
              <div className="flex justify-center mb-4">
                <Badge variant={scanResult.card.isComplete ? "default" : "secondary"} className="text-lg px-4 py-2">
                  {scanResult.card.currentStamps} / {scanResult.card.totalStamps} Stamps
                </Badge>
              </div>
              
              {scanResult.card.isComplete && (
                <p className="text-green-600 font-medium mb-4">
                  Congratulations! You can now redeem your reward!
                </p>
              )}
              
              <div className="space-y-2 text-sm text-gray-600">
                <p>Customer: {scanResult.customer.email || scanResult.customer.phone}</p>
                <p>Card: {scanResult.card.title}</p>
              </div>
              
              <Button onClick={resetScan} className="mt-4">
                Scan Another Code
              </Button>
            </div>
          </Card>
        )}

        <div className="text-center mt-6">
          <Button variant="ghost" onClick={() => navigate('/')}>
            Back to Home
          </Button>
        </div>
      </div>
    </div>
  );
}