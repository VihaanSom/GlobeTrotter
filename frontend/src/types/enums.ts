export enum Role {
  USER = 'USER',
  ADMIN = 'ADMIN',
}

export enum TripVisibility {
  PRIVATE = 'PRIVATE',
  PUBLIC = 'PUBLIC',
}

export enum TripStatus {
  DRAFT = 'DRAFT',
  PLANNED = 'PLANNED',
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
}

export enum ActivityCategory {
  SIGHTSEEING = 'SIGHTSEEING',
  FOOD = 'FOOD',
  ADVENTURE = 'ADVENTURE',
  CULTURE = 'CULTURE',
  NIGHTLIFE = 'NIGHTLIFE',
  SHOPPING = 'SHOPPING',
  CUSTOM = 'CUSTOM',
}

export enum ExpenseCategory {
  TRANSPORT = 'TRANSPORT',
  STAY = 'STAY',
  FOOD = 'FOOD',
  ACTIVITY = 'ACTIVITY',
  OTHER = 'OTHER',
}

export enum SharePermission {
  VIEW = 'VIEW',
  EDIT = 'EDIT',
}
