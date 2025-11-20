import { useState } from 'react';
import { Plus, Edit, Eye, QrCode, Download, Copy } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import QRCode from 'qrcode.react';
import { toast } from 'sonner';

interface Card {
  id: string;
  title: string;
  description: string;
  totalStamps: number;
  reward: string;
  isActive: boolean;
  isPublic: boolean;
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  qrCode: string;
  qrCodeImage: string;
  validUntil: string | null;
  createdAt: string;
  merchantId: string;
  _count?: {
    stamps: number;
  };
}

export default function MerchantCards() {
  const navigate = useNavigate();
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [showQRModal, setShowQRModal] = useState(false);

  const { data: cards = [], isLoading: loading } = useQuery({
    queryKey: ['cards'],
    queryFn: async () => {
      const response = await api.get('/cards');
      return response.data.data || [];
    }
  });

  const handleCopyQrCode = (card: Card) => {
    const qrUrl = `${window.location.origin}/scan/${card.qrCode}`;
    navigator.clipboard.writeText(qrUrl);
    toast.success('QR Code link copied to clipboard!');
  };

  const handleDownloadQR = (card: Card) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 400;
    canvas.height = 500;

    // Background
    ctx.fillStyle = card.backgroundColor || '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Header
    ctx.fillStyle = card.primaryColor || '#3B82F6';
    ctx.fillRect(0, 0, canvas.width, 80);

    // Title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(card.title, canvas.width / 2, 50);

    // QR Code
    const qrCanvas = document.createElement('canvas');
    QRCode.toCanvas(qrCanvas, card.qrCode, { width: 200, height: 200 }, (error) => {
      if (error) {
        toast.error('Failed to generate QR code');
        return;
      }

      ctx.drawImage(qrCanvas, 100, 120, 200, 200);

      // Reward text
      ctx.fillStyle = card.secondaryColor || '#1E40AF';
      ctx.font = 'bold 18px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(`Collect ${card.totalStamps} stamps`, canvas.width / 2, 350);
      ctx.fillText(`Get: ${card.reward}`, canvas.width / 2, 380);

      // Download
      const link = document.createElement('a');
      link.download = `${card.title.replace(/\s+/g, '_')}_QR.png`;
      link.href = canvas.toDataURL();
      link.click();

      toast.success('QR Code downloaded successfully!');
    });
  };

  const openQRModal = (card: Card) => {
    setSelectedCard(card);
    setShowQRModal(true);
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="flex justify-between items-center mb-6">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="h-10 bg-gray-200 rounded w-32"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Loyalty Cards</h1>
        <button 
          onClick={() => navigate('/merchant/cards/new')} 
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Create New Card
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((card) => (
          <div key={card.id} className="bg-white rounded-lg shadow-md overflow-hidden border">
            <div 
              className="h-32 flex items-center justify-center text-white"
              style={{ backgroundColor: card.primaryColor }}
            >
              <div className="text-center">
                <h3 className="text-xl font-bold mb-2">{card.title}</h3>
                <p className="text-sm opacity-90">{card.totalStamps} stamps</p>
              </div>
            </div>
            
            <div className="p-6">
              <div className="flex gap-2 mb-4">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  card.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {card.isActive ? "Active" : "Inactive"}
                </span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  card.isPublic ? 'bg-blue-100 text-blue-800 border border-blue-200' : 'bg-gray-100 text-gray-800'
                }`}>
                  {card.isPublic ? "Public" : "Private"}
                </span>
              </div>
              
              <p className="text-gray-600 text-sm mb-4">{card.description}</p>
              
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span>Reward:</span>
                  <span className="font-medium">{card.reward}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Stamps Given:</span>
                  <span className="font-medium">{card._count?.stamps || 0}</span>
                </div>
              </div>

              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => handleCopyQrCode(card)}
                  className="flex-1 border border-gray-300 hover:bg-gray-50 px-3 py-2 rounded text-sm flex items-center justify-center gap-1"
                >
                  <Copy className="h-4 w-4" />
                  Copy Link
                </button>
                <button
                  onClick={() => handleDownloadQR(card)}
                  className="border border-gray-300 hover:bg-gray-50 px-3 py-2 rounded text-sm flex items-center justify-center"
                >
                  <Download className="h-4 w-4" />
                </button>
                <button
                  onClick={() => openQRModal(card)}
                  className="border border-gray-300 hover:bg-gray-50 px-3 py-2 rounded text-sm flex items-center justify-center"
                >
                  <QrCode className="h-4 w-4" />
                </button>
                <button
                  onClick={() => navigate(`/merchant/cards/${card.id}/edit`)}
                  className="border border-gray-300 hover:bg-gray-50 px-3 py-2 rounded text-sm"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => navigate(`/merchant/cards/${card.id}`)}
                  className="border border-gray-300 hover:bg-gray-50 px-3 py-2 rounded text-sm"
                >
                  <Eye className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {cards.length === 0 && (
        <div className="text-center py-12">
          <div className="h-16 w-16 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center">
            <QrCode className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No loyalty cards yet</h3>
          <p className="text-gray-600 mb-4">
            Create your first loyalty card to start rewarding your customers.
          </p>
          <button 
            onClick={() => navigate('/merchant/cards/new')} 
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 mx-auto"
          >
            <Plus className="h-4 w-4" />
            Create Your First Card
          </button>
        </div>
      )}

      {/* QR Code Modal */}
      {showQRModal && selectedCard && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">{selectedCard.title} - QR Code</h3>
              <button
                onClick={() => setShowQRModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>
            
            <div className="text-center">
              <div className="bg-white p-4 rounded-lg border-2 border-gray-200 inline-block">
                <QRCode
                  value={selectedCard.qrCode}
                  size={200}
                  level="H"
                  includeMargin={true}
                />
              </div>
              
              <div className="mt-4 space-y-2">
                <p className="text-sm text-gray-600">
                  Scan this QR code to collect stamps
                </p>
                <p className="text-xs text-gray-500 font-mono bg-gray-100 p-2 rounded">
                  {selectedCard.qrCode}
                </p>
              </div>

              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => {
                    handleCopyQrCode(selectedCard);
                    setShowQRModal(false);
                  }}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm flex items-center justify-center gap-2"
                >
                  <Copy className="h-4 w-4" />
                  Copy Link
                </button>
                <button
                  onClick={() => {
                    handleDownloadQR(selectedCard);
                    setShowQRModal(false);
                  }}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm flex items-center justify-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}