import React from 'react';
import { ShareNetworkIcon, CompassIcon, ForkKnifeIcon, MountainsIcon, BankIcon, MartiniIcon, ShoppingCartIcon, StarIcon, BedIcon, CarIcon, TicketIcon, ShoppingBagIcon } from '@phosphor-icons/react';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import ProgressBar from '@/components/ui/ProgressBar';
import { mockTokyoTripDetail } from '@/mock/trips';
import { ActivityCategory, ExpenseCategory } from '@/types/models';

const getActivityIcon = (category: ActivityCategory) => {
  switch (category) {
    case ActivityCategory.SIGHTSEEING: return <CompassIcon weight="duotone" />;
    case ActivityCategory.FOOD: return <ForkKnifeIcon weight="duotone" />;
    case ActivityCategory.ADVENTURE: return <MountainsIcon weight="duotone" />;
    case ActivityCategory.CULTURE: return <BankIcon weight="duotone" />;
    case ActivityCategory.NIGHTLIFE: return <MartiniIcon weight="duotone" />;
    case ActivityCategory.SHOPPING: return <ShoppingCartIcon weight="duotone" />;
    case ActivityCategory.CUSTOM: return <StarIcon weight="duotone" />;
    default: return <StarIcon weight="duotone" />;
  }
};

const getExpenseIcon = (category: ExpenseCategory) => {
  switch (category) {
    case ExpenseCategory.STAY: return <BedIcon weight="duotone" />;
    case ExpenseCategory.TRANSPORT: return <CarIcon weight="duotone" />;
    case ExpenseCategory.FOOD: return <ForkKnifeIcon weight="duotone" />;
    case ExpenseCategory.ACTIVITY: return <TicketIcon weight="duotone" />;
    case ExpenseCategory.OTHER: return <ShoppingBagIcon weight="duotone" />;
    default: return <StarIcon weight="duotone" />;
  }
};

const ItineraryViewPage = () => {
  const trip = mockTokyoTripDetail;

  const totalSpent = trip.expenses.reduce((sum, e) => sum + e.amount, 0);
  const remaining = (trip.totalBudget || 0) - totalSpent;
  const isOverBudget = remaining < 0;

  // Group activities by date (simplification for mock data)
  const activities = trip.stops[0]?.stopActivities || [];

  return (
    <div className="w-full h-[calc(100vh-4rem)] flex flex-col overflow-hidden">
      {/* Trip Header */}
      <div className="w-full px-8 py-6 border-b border-base-200 shrink-0 bg-base-100 flex justify-between items-center z-10">
        <div>
          <h1 className="text-3xl font-extrabold">{trip.title}</h1>
          <p className="text-base-content/60">{trip.description} · {trip.startDate} – {trip.endDate}</p>
        </div>
        <Button variant="primary" leftIcon={<ShareNetworkIcon weight="duotone" size={20} />}>
          Share Itinerary
        </Button>
      </div>

      {/* Split Container */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[7fr_3fr] overflow-hidden">
        
        {/* LEFT: Chronological Timeline */}
        <div className="overflow-y-auto p-8 border-r border-base-200">
          <h2 className="text-2xl font-bold mb-8">Chronological Timeline</h2>
          
          <div className="relative border-l-2 border-base-300 ml-5 pl-8 pb-10">
            {/* Day 1 Group */}
            <div className="mb-10 relative">
              <div className="absolute -left-[42px] top-0 bg-base-100 py-2">
                <Badge variant="primary" className="text-white font-semibold shadow-sm text-sm">Day 1 · Arrival</Badge>
              </div>
              <div className="pt-10 flex flex-col gap-8">
                {activities.slice(0, 3).map((act, i) => (
                  <div key={act.id} className="relative">
                    <div className="absolute -left-[43px] top-1 w-6 h-6 rounded-full bg-base-100 border-2 border-primary flex items-center justify-center text-primary z-10">
                      {getActivityIcon(act.category)}
                    </div>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-primary text-sm">{act.startTime}</span>
                        <span className="text-xs text-base-content/50 uppercase tracking-wider">{act.category}</span>
                      </div>
                      <h4 className="font-bold text-lg leading-tight">{act.name}</h4>
                      {act.estimatedCost > 0 && <span className="text-sm text-base-content/60">Est: ${(act.estimatedCost).toLocaleString()}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Day 2 Group */}
            <div className="mb-10 relative">
              <div className="absolute -left-[42px] top-0 bg-base-100 py-2">
                <Badge variant="primary" className="text-white font-semibold shadow-sm text-sm">Day 2 · Temples</Badge>
              </div>
              <div className="pt-10 flex flex-col gap-8">
                {activities.slice(3).map((act, i) => (
                  <div key={act.id} className="relative">
                    <div className="absolute -left-[43px] top-1 w-6 h-6 rounded-full bg-base-100 border-2 border-primary flex items-center justify-center text-primary z-10">
                      {getActivityIcon(act.category)}
                    </div>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-primary text-sm">{act.startTime}</span>
                        <span className="text-xs text-base-content/50 uppercase tracking-wider">{act.category}</span>
                      </div>
                      <h4 className="font-bold text-lg leading-tight">{act.name}</h4>
                      {act.estimatedCost > 0 && <span className="text-sm text-base-content/60">Est: ${(act.estimatedCost).toLocaleString()}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Budget Sidebar */}
        <div className="overflow-y-auto p-8 bg-base-200/30">
          <div className="bg-primary text-primary-content rounded-2xl p-6 mb-8 shadow-md">
            <span className="badge badge-primary badge-outline border-primary-content/30 text-primary-content text-xs font-bold mb-2">TRIP ESTIMATED TOTAL</span>
            <div className="text-4xl font-extrabold">${(trip.totalBudget || 0).toLocaleString()}</div>
          </div>

          <h3 className="text-xl font-bold mb-6">Allocated Spend Breakdown</h3>
          
          <div className="flex flex-col gap-6 mb-8">
            {trip.expenses.map(exp => (
              <div key={exp.id} className="flex items-center gap-4">
                <div className="w-10 h-10 shrink-0 rounded-full bg-base-100 border border-base-200 flex items-center justify-center text-base-content/70">
                  {getExpenseIcon(exp.category)}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between mb-1">
                    <span className="font-bold text-sm">{exp.category}</span>
                    <span className="text-sm font-medium">${(exp.amount).toLocaleString()}</span>
                  </div>
                  <ProgressBar value={exp.amount} max={1000} color="primary" />
                </div>
              </div>
            ))}
          </div>

          <div className="bg-base-100 border border-base-200 rounded-xl p-5 flex flex-col gap-2 shadow-sm">
            <div className="flex justify-between text-sm">
              <span className="text-base-content/60">Total Budget</span>
              <span className="font-semibold">${(trip.totalBudget || 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-base-content/60">Total Spent</span>
              <span className="font-semibold text-primary">${(totalSpent).toLocaleString()}</span>
            </div>
            <div className="border-t border-base-200 my-1 pt-2 flex justify-between">
              <span className="font-bold">Remaining Balance</span>
              <span className={`font-bold ${isOverBudget ? 'text-error' : 'text-success'}`}>
                {isOverBudget ? '-' : '+'}${Math.abs(remaining).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ItineraryViewPage;
