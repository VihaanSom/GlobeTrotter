export const mockAdminAnalytics = {
  users: [
    { id: '1', name: 'John Doe', email: 'john@example.com', trips: 4, status: 'Active', lastActive: '2 hrs ago' },
    { id: '2', name: 'Elena Rostova', email: 'elena@example.com', trips: 12, status: 'Active', lastActive: '5 mins ago' },
    { id: '3', name: 'Aleksey Volkov', email: 'aleksey@example.com', trips: 2, status: 'Pending', lastActive: '1 day ago' },
    { id: '4', name: 'Sarah Jenkins', email: 'sarah@example.com', trips: 7, status: 'Active', lastActive: '3 hrs ago' },
    { id: '5', name: 'Kenji Sato', email: 'kenji@example.com', trips: 5, status: 'Active', lastActive: '1 hr ago' }
  ],
  popularDestinations: [
    { name: 'Kyoto', value: 50 },
    { name: 'Amalfi', value: 25 },
    { name: 'Santorini', value: 25 }
  ],
  monthlyActiveUsers: [
    { name: 'Aug', value: 25000 },
    { name: 'Sep', value: 38000 },
    { name: 'Oct', value: 32000 },
    { name: 'Nov', value: 45000 },
    { name: 'Dec', value: 58000 },
    { name: 'Jan', value: 76000 }
  ],
  topActivities: [
    { name: 'Guided City Tour', booked: 1245 },
    { name: 'Cooking Class', booked: 980 },
    { name: 'Wine Tasting', booked: 850 },
    { name: 'Museum Pass', booked: 720 },
    { name: 'Boat Cruise', booked: 650 }
  ]
};
