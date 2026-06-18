// src/context/DataContext.tsx
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Cluster, Order, ClusterMember, AppOption } from '../types';
import { useAuth } from './AuthContext';

interface DataContextType {
  clusters: Cluster[];
  orders: Order[];
  members: ClusterMember[];

  createCluster: (name: string, appName: AppOption, timeSlot?: string) => void;
  joinCluster: (clusterId: string) => void;
  leaveCluster: (clusterId: string) => void;

  createOrder: (
    clusterId: string,
    productName: string,
    category: string,
    brand: string,
    quantity: number,
    specialNotes: string,
    amount: number,
    imageData?: string,
    imageUrl?: string
  ) => void;

  acceptOrder: (orderId: string) => void;
  markPurchased: (orderId: string) => void;
  markReadyGenerateCode: (orderId: string) => string;
  verifyHandoverCode: (orderId: string, code: string) => boolean;

  getUserClusters: () => Cluster[];
  getClusterOrders: (clusterId: string) => Order[];
  getClusterMembers: (clusterId: string) => ClusterMember[];
  isUserClusterMember: (clusterId: string) => boolean;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [clusters, setClusters] = useState<Cluster[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [members, setMembers] = useState<ClusterMember[]>([]);

  // Load from localStorage on start
  useEffect(() => {
    const storedClusters = localStorage.getItem('clusters');
    const storedOrders = localStorage.getItem('orders');
    const storedMembers = localStorage.getItem('members');

    if (storedClusters) setClusters(JSON.parse(storedClusters));
    if (storedOrders) setOrders(JSON.parse(storedOrders));
    if (storedMembers) setMembers(JSON.parse(storedMembers));
  }, []);

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem('clusters', JSON.stringify(clusters));
  }, [clusters]);

  useEffect(() => {
    localStorage.setItem('orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('members', JSON.stringify(members));
  }, [members]);

  // Create Cluster
  const createCluster = (name: string, appName: AppOption, timeSlot = '') => {
    if (!user) return;

    const newCluster: Cluster = {
      id: crypto.randomUUID(),
      name,
      appName,
      timeSlot,
      ownerId: user.id,
      ownerName: user.fullName,
      isActive: true,
      memberCount: 1,
      createdAt: new Date().toISOString()
    };

    setClusters(prev => [...prev, newCluster]);

    const newMember: ClusterMember = {
      id: crypto.randomUUID(),
      clusterId: newCluster.id,
      userId: user.id,
      userName: user.fullName,
      joinedAt: new Date().toISOString()
    };

    setMembers(prev => [...prev, newMember]);
  };

  // Join Cluster
  const joinCluster = (clusterId: string) => {
    if (!user) return;
    if (members.some(m => m.clusterId === clusterId && m.userId === user.id)) return;

    const newMember: ClusterMember = {
      id: crypto.randomUUID(),
      clusterId,
      userId: user.id,
      userName: user.fullName,
      joinedAt: new Date().toISOString()
    };

    setMembers(prev => [...prev, newMember]);

    setClusters(prev =>
      prev.map(c => (c.id === clusterId ? { ...c, memberCount: c.memberCount + 1 } : c))
    );
  };

  // Leave Cluster
  const leaveCluster = (clusterId: string) => {
    if (!user) return;

    setMembers(prev =>
      prev.filter(m => !(m.clusterId === clusterId && m.userId === user.id))
    );

    setClusters(prev =>
      prev.map(c =>
        c.id === clusterId
          ? { ...c, memberCount: Math.max(0, c.memberCount - 1) }
          : c
      )
    );
  };

  // Create Order
  const createOrder = (
    clusterId: string,
    productName: string,
    category: string,
    brand: string,
    quantity: number,
    specialNotes: string,
    amount: number,
    imageData?: string,
    imageUrl?: string
  ) => {
    if (!user) return;

    const newOrder: Order = {
      id: crypto.randomUUID(),
      clusterId,
      memberId: user.id,
      memberName: user.fullName,

      productName,
      category,
      brand,
      quantity,
      specialNotes,
      amount,

      imageData,
      imageUrl,

      status: 'pending',
      createdAt: new Date().toISOString()
    };

    setOrders(prev => [...prev, newOrder]);
  };

  // Accept Order
  const acceptOrder = (orderId: string) => {
    setOrders(prev =>
      prev.map(o =>
        o.id === orderId ? { ...o, status: 'accepted', markedAt: new Date().toISOString() } : o
      )
    );
  };

  // Mark Purchased
  const markPurchased = (orderId: string) => {
    setOrders(prev =>
      prev.map(o =>
        o.id === orderId ? { ...o, status: 'purchased', markedAt: new Date().toISOString() } : o
      )
    );
  };

  // Generate pickup code
  const generateHandoverCode = (): string =>
    Math.floor(100000 + Math.random() * 900000).toString();

  // Mark Ready (owner generates code)
  const markReadyGenerateCode = (orderId: string): string => {
    const code = generateHandoverCode();

    setOrders(prev =>
      prev.map(o =>
        o.id === orderId
          ? {
              ...o,
              status: 'ready',
              handoverCode: code,
              markedAt: new Date().toISOString()
            }
          : o
      )
    );

    return code; // owner doesn't display it, member will see it
  };

  // Verify code (owner)
  const verifyHandoverCode = (orderId: string, code: string): boolean => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return false;

    if (order.handoverCode === code) {
      setOrders(prev =>
        prev.map(o =>
          o.id === orderId
            ? { ...o, status: 'delivered', markedAt: new Date().toISOString() }
            : o
        )
      );
      return true;
    }
    return false;
  };

  // Helpers
  const getUserClusters = () => {
    if (!user) return [];
    const userClusterIds = members.filter(m => m.userId === user.id).map(m => m.clusterId);
    return clusters.filter(c => userClusterIds.includes(c.id));
  };

  const getClusterOrders = (clusterId: string) =>
    orders.filter(o => o.clusterId === clusterId);

  const getClusterMembers = (clusterId: string) =>
    members.filter(m => m.clusterId === clusterId);

  const isUserClusterMember = (clusterId: string) =>
    !!members.find(m => m.clusterId === clusterId && m.userId === user?.id);

  return (
    <DataContext.Provider
      value={{
        clusters,
        orders,
        members,

        createCluster,
        joinCluster,
        leaveCluster,

        createOrder,
        acceptOrder,
        markPurchased,
        markReadyGenerateCode,
        verifyHandoverCode,

        getUserClusters,
        getClusterOrders,
        getClusterMembers,
        isUserClusterMember
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}
