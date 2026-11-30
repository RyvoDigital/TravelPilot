import type { Friend, FriendId } from './types'
import ana from '../assets/photos/ana.webp'
import ben from '../assets/photos/ben.webp'
import carla from '../assets/photos/carla.webp'

export const FRIENDS: Record<FriendId, Friend> = {
  ana: { id: 'ana', name: 'Ana', taste: 'Culture', ask: 'Art', color: 'var(--color-teal)', photo: ana },
  ben: { id: 'ben', name: 'Ben', taste: 'Food', ask: 'Tapas', color: 'var(--color-saffron)', photo: ben },
  carla: { id: 'carla', name: 'Carla', taste: 'Party', ask: 'Nightlife', color: 'var(--color-rose)', photo: carla },
}

export const FRIEND_IDS: FriendId[] = ['ana', 'ben', 'carla']

/** The phone belongs to Ana. */
export const ME: FriendId = 'ana'
