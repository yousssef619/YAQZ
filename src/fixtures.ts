export const roles = {
  manager: 'Transportation Company Manager',
  fleet: 'Fleet / Operations Manager',
  it: 'Company IT Administrator',
  system: 'YAQZ System Administrator',
  hardware: 'Maintenance / Technical Support',
}
export type Role = keyof typeof roles
export const roleKeys = Object.keys(roles) as Role[]
export const landing = (role: Role) =>
  role === 'hardware' ? '/hardware' : role === 'system' ? '/system' : '/dashboard'
export const demoPassword = 'YaqzDemo2026'
export const roleName: Record<Role, string> = {
  manager: 'Tarek Mahmoud',
  fleet: 'Omar Ahmed',
  it: 'Nadia Hassan',
  system: 'Salma Nabil',
  hardware: 'Ahmed Ali',
}
export const demoEmail = (role: Role) => role + '@company-placeholder.com'
export const types = [
  'Driver Drowsiness',
  'Mobile Phone Usage',
  'Driver Distraction',
  'Hands Off Steering Wheel',
]
export type Driver = { id: string; name: string; active: boolean; phone: string }
const first = ['Karim Mansour', 'Tarek El-Sayed', 'Mahmoud Fathy', 'Hossam Nabil', 'Youssef Adel']
const given = ['Waleed', 'Mostafa', 'Sherif', 'Khaled', 'Mohamed', 'Hassan', 'Ramy', 'Amr']
const family = ['Kamal', 'Ibrahim', 'Gaber', 'Othman', 'Hassan']
export const drivers: Driver[] = Array.from({ length: 45 }, (_, i) => ({
  id: 'DRV-' + (['1042', '1039', '0988', '1013', '1025'][i] || String(900 + i).padStart(4, '0')),
  name: first[i] || given[(i - 5) % 8] + ' ' + family[Math.floor((i - 5) / 8)],
  active: ![2, 38, 42].includes(i),
  phone: i === 0 ? '+20 100 412 8890' : '',
}))

export const devices = [
  {
    id: 'CAM-402-A',
    type: 'Camera Unit',
    bus: 'BUS-EG-402',
    state: 'Operational',
    info: 'The camera is reporting normally. No faults are currently recorded.',
  },
  {
    id: 'ALT-118-B',
    type: 'Audio-Visual Alert Device',
    bus: 'BUS-EG-118',
    state: 'Warning',
    info: 'Intermittent voltage drop detected on cabin power harness during ignition cycles. Physical inspection required onboard.',
  },
  {
    id: 'SNS-205-C',
    type: 'Sensor Unit (Optional Scope)',
    bus: 'BUS-EG-205',
    state: 'Unavailable',
    info: 'The sensor has stopped reporting. Check the onboard connection and confirm that readings resume.',
  },
]
export const buses = [
  402, 118, 205, 367, 427, 709, 104, 411, 228, 893, 650, 319, 227, 641, 819, 514,
].map((v) => 'BUS-EG-' + v)
export type Trip = {
  id: string
  driver: string
  bus: string
  date: string
  start: string
  end: string
}
export type Incident = {
  id: string
  trip: string
  driver: string
  bus: string
  date: string
  time: string
  type: string
  evidence: string
}
const trips: Trip[] = []
const incidents: Incident[] = []
function addTrip(
  id: number,
  day: number,
  driver: number,
  bus: number,
  hour: number,
  events: [number, string, number][] = [],
) {
  const date = new Date(Date.UTC(2026, 10, day)).toISOString().slice(0, 10)
  const record = {
    id: 'TRP-2026-' + id,
    driver: drivers[driver].id,
    bus: buses[bus],
    date,
    start: String(hour).padStart(2, '0') + ':30',
    end: String(hour + 3).padStart(2, '0') + ':45',
  }
  trips.push(record)
  for (const [code, time, index] of events) {
    const evidence =
      code === 411
        ? 'No media attached'
        : code === 409
          ? 'Trip TRP-' + id
          : code % 2 === 0
            ? 'Snapshot available'
            : 'No media attached'
    incidents.push({
      id: 'INC-2026-0' + code,
      trip: record.id,
      driver: record.driver,
      bus: record.bus,
      date,
      time,
      type: types[index],
      evidence,
    })
  }
}
// Demo calendar ends on the date shown in the design.
addTrip(884, 25, 4, 2, 12)
addTrip(881, 25, 0, 0, 7, [[412, '08:42:14', 0]])
addTrip(879, 24, 1, 1, 17, [[411, '19:15:02', 1]])
addTrip(878, 24, 3, 2, 12, [[409, '14:08:11', 2]])
addTrip(874, 23, 4, 0, 9, [[404, '11:27:03', 3]])
addTrip(872, 22, 1, 1, 9, [
  [400, '10:14:10', 0],
  [401, '11:23:08', 2],
])
addTrip(869, 20, 3, 3, 10, [[395, '12:10:30', 1]])
addTrip(865, 18, 0, 0, 14, [[388, '16:10:00', 2]])
addTrip(863, 17, 1, 1, 10, [[386, '11:04:41', 1]])
addTrip(860, 15, 0, 0, 7, [
  [380, '08:31:12', 0],
  [381, '09:42:00', 1],
])
addTrip(856, 13, 3, 2, 11, [
  [376, '12:20:00', 0],
  [377, '13:01:30', 2],
])
addTrip(852, 11, 1, 1, 10, [[372, '11:27:44', 3]])
addTrip(848, 9, 0, 0, 7, [
  [366, '08:07:00', 0],
  [367, '08:50:04', 1],
])
addTrip(832, 3, 3, 2, 14, [[360, '15:06:10', 0]])
addTrip(824, 0, 3, 2, 7, [[353, '09:28:03', 0]])
for (let i = 0; i < 49; i++)
  addTrip(820 - i, 23 - Math.floor(i / 2), i < 10 ? 0 : i < 24 ? 1 : 4, i % 16, i % 2 ? 14 : 6)
export const byDate = (a: Trip, b: Trip) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)
export const demoTrips = trips.sort(byDate)
export const demoIncidents = incidents.sort((a, b) =>
  (b.date + b.time).localeCompare(a.date + a.time),
)
export const prettyTime = (date = new Date()) =>
  new Intl.DateTimeFormat('sv-SE', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
