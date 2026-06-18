// src/components/ClusterDetails.tsx
import { useState } from 'react';
import { ArrowLeft, Users, Package, X, CheckCircle, Plus } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { Cluster, AppOption, Order } from '../types';
import AddOrderModal from './AddOrderModal';

interface ClusterDetailsProps {
  cluster: Cluster;
  onBack: () => void;
}

const APP_COLORS: Record<AppOption, string> = {
  Swiggy: 'bg-orange-500',
  Zomato: 'bg-red-500',
  Blinkit: 'bg-yellow-400',
  Instamart: 'bg-green-500',
  EatSure: 'bg-blue-500',
  "Domino's": 'bg-blue-600'
};

export default function ClusterDetails({ cluster, onBack }: ClusterDetailsProps) {
  const { user } = useAuth();
  const {
    getClusterOrders,
    getClusterMembers,
    acceptOrder,
    markPurchased,
    markReadyGenerateCode,
    verifyHandoverCode,
    leaveCluster
  } = useData();

  const [showAddOrder, setShowAddOrder] = useState(false);
  const [verifyInput, setVerifyInput] = useState('');
  const [verifyMessage, setVerifyMessage] = useState('');

  const orders = getClusterOrders(cluster.id);
  const members = getClusterMembers(cluster.id);
  const isOwner = user?.id === cluster.ownerId;

  const handleAccept = (orderId: string) => {
    acceptOrder(orderId);
  };

  const handleMarkPurchased = (orderId: string) => {
    markPurchased(orderId);
  };

  const handleMarkReady = (orderId: string) => {
    // owner triggers generation; code stored in order; owner does not see code
    markReadyGenerateCode(orderId);
  };

  const handleVerify = (order: Order) => {
    const ok = verifyHandoverCode(order.id, verifyInput.trim());
    if (ok) {
      setVerifyMessage('✔ Code correct — order marked delivered.');
    } else {
      setVerifyMessage('❌ Code incorrect.');
    }
    setVerifyInput('');
  };

  const handleLeaveCluster = () => {
    if (confirm('Are you sure you want to leave this cluster?')) {
      leaveCluster(cluster.id);
      onBack();
    }
  };

  return (
    <div className="space-y-6">
      {/* header */}
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </button>

        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <div className={`w-12 h-12 ${APP_COLORS[cluster.appName as AppOption]} rounded-lg flex items-center justify-center text-white font-bold text-xl`}>
              {cluster.appName[0]}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{cluster.name}</h1>
              <p className="text-gray-500">{cluster.appName}</p>
            </div>
          </div>
        </div>

        {!isOwner && (
          <button
            onClick={handleLeaveCluster}
            className="px-4 py-2 border border-red-300 text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium"
          >
            Leave
          </button>
        )}
      </div>

      {/* stats */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-2 text-gray-600 mb-1">
            <Users className="w-5 h-5" />
            <span className="text-sm font-medium">Members</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{members.length}</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-2 text-gray-600 mb-1">
            <Package className="w-5 h-5" />
            <span className="text-sm font-medium">Orders</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{orders.length}</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <span className="text-sm font-medium text-gray-600">Total Amount</span>
          <p className="text-2xl font-bold text-gray-900">₹{orders.reduce((s, o) => s + o.amount, 0).toFixed(2)}</p>
        </div>
      </div>

      {/* orders */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">Orders</h2>
          <button onClick={() => setShowAddOrder(true)} className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium">
            <Plus className="w-4 h-4" /> Add Order
          </button>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-8 text-gray-500">No orders yet. Be the first to add one!</div>
        ) : (
          <div className="space-y-3">
            {orders.map(order => (
              <div key={order.id} className="mt-4 p-4 bg-gray-50 rounded-lg border">
                <div className="flex gap-4">
                  <div className="w-20 h-20 bg-gray-100 rounded overflow-hidden flex items-center justify-center">
                    {order.imageData ? (
                      <img src={order.imageData} alt={order.productName} className="object-cover w-full h-full" />
                    ) : order.imageUrl ? (
                      <img src={order.imageUrl} alt={order.productName} className="object-cover w-full h-full" />
                    ) : (
                      <div className="text-xs text-gray-500 px-2">No Image</div>
                    )}
                  </div>

                  <div className="flex-1">
                    <p className="text-lg font-bold text-gray-900">{order.productName}</p>
                    <p className="text-sm text-gray-600">Category: {order.category} • Brand: {order.brand}</p>
                    <p className="text-sm text-gray-600">Quantity: {order.quantity}</p>
                    {order.specialNotes && <p className="text-sm text-gray-500">Notes: {order.specialNotes}</p>}
                    <p className="text-sm font-semibold mt-1">Amount: ₹{order.amount}</p>
                    <p className={`text-sm mt-1 ${order.status === 'ready' || order.status === 'delivered' ? 'text-green-600' : 'text-orange-600'}`}>Status: {order.status}</p>
                  </div>
                </div>

                {/* owner controls */}
                {isOwner && order.status === 'pending' && (
                  <div className="mt-3 flex gap-2">
                    <button onClick={() => handleAccept(order.id)} className="px-3 py-2 bg-green-500 text-white rounded">Accept</button>
                  </div>
                )}

                {isOwner && order.status === 'accepted' && (
                  <div className="mt-3 flex gap-2">
                    <button onClick={() => handleMarkPurchased(order.id)} className="px-3 py-2 bg-indigo-500 text-white rounded">Mark Purchased</button>
                    <button onClick={() => handleMarkReady(order.id)} className="px-3 py-2 bg-orange-500 text-white rounded">Mark Ready (Generate Code)</button>
                  </div>
                )}

                {/* ready: member sees code, owner verifies */}
                {order.status === 'ready' && order.memberId === user?.id && (
                  <div className="mt-3 p-3 bg-green-100 text-green-700 rounded">
                    <p className="font-semibold">Your Pickup Code:</p>
                    <p className="text-2xl font-bold tracking-widest">{order.handoverCode}</p>
                    <p className="text-xs mt-1">Share this code only with the owner when picking up.</p>
                  </div>
                )}

                {order.status === 'ready' && isOwner && order.memberId !== user?.id && (
                  <div className="mt-3">
                    <p className="font-semibold text-gray-700">Verify Pickup Code</p>
                    <div className="mt-2 flex gap-2">
                      <input value={verifyInput} onChange={(e) => setVerifyInput(e.target.value)} placeholder="Enter code" className="flex-1 border px-3 py-2 rounded" />
                      <button onClick={() => handleVerify(order)} className="px-4 py-2 bg-blue-600 text-white rounded">Verify</button>
                    </div>
                    {verifyMessage && <p className="mt-2 text-sm">{verifyMessage}</p>}
                  </div>
                )}

                {order.status === 'delivered' && (
                  <div className="mt-3 p-2 bg-green-50 text-green-700 rounded text-sm">Delivered</div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* add order modal component */}
      {showAddOrder && <AddOrderModal clusterId={cluster.id} onClose={() => setShowAddOrder(false)} />}
    </div>
  );
}
