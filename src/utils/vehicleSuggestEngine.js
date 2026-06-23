export const VEHICLES = [
  {
    id: 'bike',
    name: 'Eco-E-Bike',
    type: 'Bicycle / Motorbike',
    maxWeight: 15, // kg
    maxLength: 0.5, // meters
    maxWidth: 0.4,
    maxHeight: 0.4,
    maxVolume: 0.08, // m³
    basePrice: 5.00,
    perKmRate: 0.80,
    description: 'Bypasses traffic quickly. Best for documents, food, and small grocery bags.',
    emissions: 'Zero Emissions',
    icon: 'bike'
  },
  {
    id: 'eloader',
    name: 'UniVolt E-Loader',
    type: 'Electric 3-Wheeler',
    maxWeight: 180,
    maxLength: 1.3,
    maxWidth: 0.9,
    maxHeight: 1.0,
    maxVolume: 1.1,
    basePrice: 12.00,
    perKmRate: 1.40,
    description: 'Eco-friendly local utility loader. Perfect for local shop inventory and medium boxes.',
    emissions: 'Low Carbon Footprint',
    icon: 'eloader'
  },
  {
    id: 'van',
    name: 'Veloce Cargo Van',
    type: 'Delivery Van',
    maxWeight: 900,
    maxLength: 2.6,
    maxWidth: 1.5,
    maxHeight: 1.6,
    maxVolume: 6.2,
    basePrice: 28.00,
    perKmRate: 2.10,
    description: 'Great for student house shifting, bulky appliances, and multiple luggage items.',
    emissions: 'Standard Emissions',
    icon: 'van'
  },
  {
    id: 'boxtruck',
    name: 'Titan Box Truck',
    type: 'Medium Duty Truck',
    maxWeight: 3000,
    maxLength: 4.5,
    maxWidth: 2.1,
    maxHeight: 2.2,
    maxVolume: 20.8,
    basePrice: 65.00,
    perKmRate: 3.20,
    description: 'Perfect for working professionals shifting 1-2 BHK apartments and large furniture.',
    emissions: 'Heavy Emissions',
    icon: 'truck'
  },
  {
    id: 'heavyhauler',
    name: 'Hercules Heavy Hauler',
    type: 'Flatbed / Container Truck',
    maxWeight: 12000,
    maxLength: 8.0,
    maxWidth: 2.5,
    maxHeight: 2.8,
    maxVolume: 56.0,
    basePrice: 130.00,
    perKmRate: 5.00,
    description: 'Heavy duty moving logistics. Ideal for massive 3+ BHK moves or heavy industrial cargo.',
    emissions: 'Heavy Emissions',
    icon: 'heavyhauler'
  }
];

/**
 * Suggests the best vehicle based on cargo details
 * @param {object} params
 * @param {string} params.goodsType - 'groceries' | 'boxes' | 'furniture' | 'house_shift' | 'documents' | 'other'
 * @param {number} params.weight - In kg
 * @param {number} params.length - In meters
 * @param {number} params.width - In meters
 * @param {number} params.height - In meters
 * @param {number} params.distance - In km
 * @returns {object} Recommendation results
 */
export function suggestVehicle({ goodsType, weight, length, width, height, distance = 5 }) {
  const cargoWeight = parseFloat(weight) || 0.1;
  const cargoL = parseFloat(length) || 0.1;
  const cargoW = parseFloat(width) || 0.1;
  const cargoH = parseFloat(height) || 0.1;
  const cargoVol = cargoL * cargoW * cargoH;

  // Find all vehicles that can physically fit the weight and dimensions
  let candidates = VEHICLES.filter(v => {
    // Fits weight
    if (cargoWeight > v.maxWeight) return false;
    
    // Fits volume
    if (cargoVol > v.maxVolume) return false;

    // Fits length, width, height (considering orientation could rotate, we sort dimensions)
    const cargoDims = [cargoL, cargoW, cargoH].sort((a, b) => a - b);
    const vehicleDims = [v.maxLength, v.maxWidth, v.maxHeight].sort((a, b) => a - b);

    if (cargoDims[0] > vehicleDims[0] || 
        cargoDims[1] > vehicleDims[1] || 
        cargoDims[2] > vehicleDims[2]) {
      return false;
    }

    return true;
  });

  // If no vehicles fit, default to the largest vehicle
  let selectedVehicle;
  let rationale = '';

  if (candidates.length === 0) {
    selectedVehicle = VEHICLES[VEHICLES.length - 1];
    rationale = `Your cargo is extremely large or heavy (${cargoWeight} kg, ${cargoVol.toFixed(2)} m³). Hercules Heavy Hauler is recommended to safely handle this load.`;
  } else {
    // If the goodsType is house_shift, we might want to suggest at least a Cargo Van
    // even if it technically fits on a bike (e.g. they put 5kg shifting but it's house shifting)
    if (goodsType === 'house_shift') {
      candidates = candidates.filter(v => v.id !== 'bike' && v.id !== 'eloader');
      if (candidates.length === 0) {
        candidates = [VEHICLES[2]]; // Default to Van
      }
    }

    // Pick the most cost-effective candidate (which is the smallest, i.e., first in sorted candidates since VEHICLES is sorted by size/price)
    selectedVehicle = candidates[0];

    // Build explanatory text
    const volumeStr = cargoVol < 0.01 ? `${(cargoVol * 1000).toFixed(0)} Liters` : `${cargoVol.toFixed(2)} m³`;
    rationale = `Based on your cargo (${cargoWeight} kg, ${volumeStr}), the ${selectedVehicle.name} is the most cost-effective and efficient vehicle.`;

    if (goodsType === 'house_shift' && (selectedVehicle.id === 'bike' || selectedVehicle.id === 'eloader')) {
      rationale += ` Shifting house requires secure enclosed spaces, making the Cargo Van the minimum recommended.`;
    }
  }

  // Calculate pricing
  const tripDistance = parseFloat(distance) || 5;
  const cost = selectedVehicle.basePrice + (selectedVehicle.perKmRate * tripDistance);

  return {
    vehicle: selectedVehicle,
    estimatedPrice: parseFloat(cost.toFixed(2)),
    rationale,
    volume: cargoVol,
    candidates
  };
}
