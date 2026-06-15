export interface Reminder {
  id: string;
  title: string;
  text: string;
  lat: number;
  lng: number;
  radius: number; // metres
  enabled: boolean;
  createdAt: number;
  triggered?: boolean; // fired in current session
}

export interface UserLocation {
  lat: number;
  lng: number;
  accuracy: number;
}
