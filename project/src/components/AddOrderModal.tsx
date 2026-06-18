// src/components/AddOrderModal.tsx
import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useData } from '../context/DataContext';

interface AddOrderModalProps {
  clusterId: string;
  onClose: () => void;
}

const CATEGORIES = [
  'Dairy',
  'Snacks',
  'Vegetables',
  'Fruits',
  'Beverages',
  'Bakery',
  'Household Items',
  'Stationery',
  'Frozen Food',
  'Medicines'
];

const BRAND_MAP: Record<string, string[]> = {
  Dairy: ['Amul', 'Mother Dairy', 'Nandini', 'Govardhan', 'Any Brand'],
  Snacks: ['Lays', 'Kurkure', 'Bingo', 'Haldiram’s', 'Any Brand'],
  Beverages: ['Coca-Cola', 'Pepsi', 'Tropicana', 'Real', 'Any Brand'],
  Bakery: ['Britannia', 'Harvest Gold', 'English Oven', 'Any Brand'],
  default: ['Generic', 'Any Brand']
};

const QUANTITIES = [1, 2, 3, 5, 10];

export default function AddOrderModal({ clusterId, onClose }: AddOrderModalProps) {
  const { createOrder } = useData();

  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [brand, setBrand] = useState(BRAND_MAP[CATEGORIES[0]][0]);
  const [quantity, setQuantity] = useState<number>(1);
  const [specialNotes, setSpecialNotes] = useState('');
  const [amount, setAmount] = useState('');
  const [imageFileData, setImageFileData] = useState<string | undefined>(undefined);
  const [imageUrl, setImageUrl] = useState('');

  const handleImageFile = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImageFileData(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleCategoryChange = (cat: string) => {
    setCategory(cat);
    const brands = BRAND_MAP[cat] || BRAND_MAP.default;
    setBrand(brands[0] || 'Any Brand');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName.trim() || amount === '') return;

    createOrder(
      clusterId,
      productName.trim(),
      category,
      brand,
      quantity,
      specialNotes.trim(),
      parseFloat(amount),
      imageFileData,
      imageUrl || undefined
    );

    // reset
    setProductName('');
    setCategory(CATEGORIES[0]);
    setBrand(BRAND_MAP[CATEGORIES[0]][0]);
    setQuantity(1);
    setSpecialNotes('');
    setAmount('');
    setImageFileData(undefined);
    setImageUrl('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-xl font-bold">Add Order</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Product Name</label>
            <input value={productName} onChange={(e) => setProductName(e.target.value)} required className="w-full px-4 py-2 border rounded-lg" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Category</label>
              <select value={category} onChange={(e) => handleCategoryChange(e.target.value)} className="w-full px-3 py-2 border rounded-lg">
                {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Brand</label>
              <select value={brand} onChange={(e) => setBrand(e.target.value)} className="w-full px-3 py-2 border rounded-lg">
                {(BRAND_MAP[category] || BRAND_MAP.default).map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Quantity</label>
              <select value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} className="w-full px-3 py-2 border rounded-lg">
                {QUANTITIES.map(q => <option key={q} value={q}>{q}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Amount (₹)</label>
              <input type="number" step="0.01" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} required className="w-full px-3 py-2 border rounded-lg" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Image (optional)</label>
              <input type="file" accept="image/*" onChange={(e) => handleImageFile(e.target.files?.[0])} className="w-full" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Image URL (optional)</label>
            <input type="text" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="w-full px-3 py-2 border rounded-lg" placeholder="https://example.com/image.jpg" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Special Notes</label>
            <textarea value={specialNotes} onChange={(e) => setSpecialNotes(e.target.value)} className="w-full px-3 py-2 border rounded-lg" placeholder="Extra cheese, no onions..." />
          </div>

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-3 border rounded-lg">Cancel</button>
            <button type="submit" className="flex-1 px-4 py-3 bg-orange-500 text-white rounded-lg">Add Order</button>
          </div>
        </form>
      </div>
    </div>
  );
}
