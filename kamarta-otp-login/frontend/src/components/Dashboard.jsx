import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  return (
    <div className="min-h-screen grid place-items-center px-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100 w-full max-w-md text-center">
        <h1 className="text-2xl font-bold">Welcome{user?.name ? `, ${user.name}` : ''}!</h1>
        <p className="mt-2 text-gray-600">Phone: <span className="font-medium">{user?.phoneNumber}</span></p>
        <p className="mt-1 text-gray-500">User ID: <span className="font-mono">{user?.id}</span></p>
      </div>
    </div>
  );
}
