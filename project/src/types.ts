  
  export interface User {
  id: string;
  email: string;
  fullName: string;
  role?: string;
}

export interface Cluster {
  id: string;
  name: string;
  appName: string;
  ownerId: string;
  ownerName: string;
  isActive: boolean;
  memberCount: number;
  createdAt: string;
}

export interface Order {
  id: string;
  clusterId: string;
  memberId: string;
  memberName: string;

  productName: string;
  quantity: number;
  specialNotes?: string;

  itemDescription: string; // You can REMOVE this later
  amount: number;

  status: 'pending' | 'received';
  handoverCode?: string;
  createdAt: string;
  markedReceivedAt?: string;
}



export interface ClusterMember {
  id: string;
  clusterId: string;
  userId: string;
  userName: string;
  joinedAt: string;
}

export type AppOption = 'Swiggy' | 'Zomato' | 'Blinkit' | 'Instamart' | 'EatSure' | "Domino's";


export interface Cluster {
  id: string;
  name: string;
  appName: string;
  ownerId: string;
  ownerName: string;
  isActive: boolean;
  memberCount: number;
  createdAt: string;
}

export interface Order {
  id: string;
  clusterId: string;
  memberId: string;
  memberName: string;

  productName: string;
  quantity: number;
  specialNotes?: string;

  itemDescription: string; // You can REMOVE this later
  amount: number;

  status: 'pending' | 'received';
  handoverCode?: string;
  createdAt: string;
  markedReceivedAt?: string;
}



export interface ClusterMember {
  id: string;
  clusterId: string;
  userId: string;
  userName: string;
  joinedAt: string;
}

export type AppOption = 'Swiggy' | 'Zomato' | 'Blinkit' | 'Instamart' | 'EatSure' | "Domino's";
