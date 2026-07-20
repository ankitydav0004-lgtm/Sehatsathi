import { NextResponse } from "next/server";

// Haversine formula: Calculate distance between two GPS coordinates
function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(1));
}

// Extended hospital database with real GPS coordinates across India
const ALL_HOSPITALS = [
  // Delhi NCR
  { id: 1, name: "AIIMS Apex Emergency & Trauma Center", type: "Govt Multi-Specialty Trauma", address: "Ring Road, Ansari Nagar, New Delhi", city: "Delhi", phone: "+91 11 2658 8500", ambulancePhone: "102", isOpen247: true, hasIcu: true, rating: 4.9, specialties: ["Emergency ICU", "Heart Care", "Trauma", "Burn Care", "Pediatric"], lat: 28.5672, lon: 77.2100 },
  { id: 2, name: "Apollo Hospital Sarita Vihar", type: "Super Specialty", address: "Mathura Road, Sarita Vihar, Delhi", city: "Delhi", phone: "1066", ambulancePhone: "+91 11 2692 5858", isOpen247: true, hasIcu: true, rating: 4.8, specialties: ["Cardiology", "Stroke Unit", "Ventilator", "24x7 Pharmacy"], lat: 28.5392, lon: 77.2833 },
  { id: 3, name: "Safdarjung Hospital", type: "Govt Hospital", address: "Ansari Nagar West, New Delhi", city: "Delhi", phone: "+91 11 2673 0000", ambulancePhone: "108", isOpen247: true, hasIcu: true, rating: 4.5, specialties: ["General Emergency", "Ortho Trauma", "Burns", "OB-GYN Emergency"], lat: 28.5685, lon: 77.2065 },
  { id: 4, name: "Fortis Hospital Noida", type: "Private Multi-Specialty", address: "Sector 62, Noida", city: "Delhi", phone: "+91 120 430 0222", ambulancePhone: "108", isOpen247: true, hasIcu: true, rating: 4.7, specialties: ["Fracture & Ortho", "Pediatric Emergency", "Neurosurgery"], lat: 28.6258, lon: 77.3622 },
  { id: 5, name: "Max Super Specialty Hospital Saket", type: "Super Specialty", address: "Press Enclave Road, Saket, Delhi", city: "Delhi", phone: "+91 11 2651 5050", ambulancePhone: "108", isOpen247: true, hasIcu: true, rating: 4.8, specialties: ["Heart Surgery", "Cancer Care", "Kidney Transplant"], lat: 28.5277, lon: 77.2135 },
  // Mumbai
  { id: 6, name: "KEM Hospital Mumbai", type: "Govt Teaching Hospital", address: "Acharya Donde Marg, Parel, Mumbai", city: "Mumbai", phone: "+91 22 2413 6051", ambulancePhone: "108", isOpen247: true, hasIcu: true, rating: 4.6, specialties: ["Trauma Center", "Burns Unit", "Snake Bite Care", "Free Emergency"], lat: 19.0023, lon: 72.8411 },
  { id: 7, name: "Lilavati Hospital Mumbai", type: "Private Multi-Specialty", address: "A-791, Bandra Reclamation, Mumbai", city: "Mumbai", phone: "+91 22 2675 1000", ambulancePhone: "+91 22 2640 7655", isOpen247: true, hasIcu: true, rating: 4.7, specialties: ["Cardiac Care", "Neuro ICU", "Pediatric ICU"], lat: 19.0510, lon: 72.8265 },
  { id: 8, name: "JJ Hospital Mumbai", type: "Govt Hospital", address: "J.J. Marg, Nagpada, Mumbai", city: "Mumbai", phone: "+91 22 2373 5555", ambulancePhone: "108", isOpen247: true, hasIcu: true, rating: 4.4, specialties: ["General Emergency", "Free Treatment", "Anti-Venom", "Maternity"], lat: 18.9644, lon: 72.8341 },
  // Bengaluru
  { id: 9, name: "Nimhans Bengaluru", type: "Govt Neuro Hospital", address: "Hosur Road, Bengaluru", city: "Bengaluru", phone: "+91 80 2699 5000", ambulancePhone: "108", isOpen247: true, hasIcu: true, rating: 4.8, specialties: ["Neuro Emergency", "Mental Health ICU", "Stroke Unit"], lat: 12.9428, lon: 77.5962 },
  { id: 10, name: "Manipal Hospital Old Airport Road", type: "Private Super Specialty", address: "Old Airport Road, Bengaluru", city: "Bengaluru", phone: "+91 80 2502 4444", ambulancePhone: "+91 80 2502 4444", isOpen247: true, hasIcu: true, rating: 4.7, specialties: ["Multi-Organ Transplant", "Heart Surgery", "Cancer ICU"], lat: 12.9596, lon: 77.6471 },
  // Kolkata
  { id: 11, name: "SSKM Hospital Kolkata", type: "Govt Super Specialty", address: "244, AJC Bose Road, Kolkata", city: "Kolkata", phone: "+91 33 2223 4567", ambulancePhone: "108", isOpen247: true, hasIcu: true, rating: 4.5, specialties: ["Trauma", "Burns", "Pediatric", "Free Emergency"], lat: 22.5397, lon: 88.3426 },
  // Chennai
  { id: 12, name: "Rajiv Gandhi Govt General Hospital", type: "Govt General Hospital", address: "Park Town, Chennai", city: "Chennai", phone: "+91 44 2530 5000", ambulancePhone: "108", isOpen247: true, hasIcu: true, rating: 4.4, specialties: ["Multi-Trauma", "Burns", "Anti-Venom", "Free ICU"], lat: 13.0798, lon: 80.2754 },
  { id: 13, name: "Apollo Hospital Greams Road Chennai", type: "Private Super Specialty", address: "21, Greams Lane, Chennai", city: "Chennai", phone: "+91 44 2829 3333", ambulancePhone: "1066", isOpen247: true, hasIcu: true, rating: 4.9, specialties: ["Heart", "Liver Transplant", "Stroke Unit", "Neonatal"], lat: 13.0604, lon: 80.2522 },
  // Jaipur
  { id: 14, name: "SMS Hospital Jaipur", type: "Govt Hospital", address: "JLN Marg, Jaipur", city: "Jaipur", phone: "+91 141 251 8291", ambulancePhone: "108", isOpen247: true, hasIcu: true, rating: 4.3, specialties: ["General Emergency", "Snake Bite", "Burns", "Maternity"], lat: 26.9047, lon: 75.8045 },
  // Lucknow
  { id: 15, name: "KGMU Trauma Centre Lucknow", type: "Govt Trauma Centre", address: "Shah Mina Road, Lucknow", city: "Lucknow", phone: "+91 522 225 7450", ambulancePhone: "108", isOpen247: true, hasIcu: true, rating: 4.5, specialties: ["Multi-Trauma", "Road Accident", "Burns ICU", "Neuro Emergency"], lat: 26.8584, lon: 80.9175 },
  // Hyderabad
  { id: 16, name: "Nizam's Institute (NIMS) Hyderabad", type: "Govt Super Specialty", address: "Punjagutta, Hyderabad", city: "Hyderabad", phone: "+91 40 2348 9000", ambulancePhone: "108", isOpen247: true, hasIcu: true, rating: 4.6, specialties: ["Cardiology", "Neuro ICU", "Kidney Transplant", "Free Emergency"], lat: 17.4195, lon: 78.4492 },
  // Ahmedabad
  { id: 17, name: "Civil Hospital Ahmedabad", type: "Govt Hospital", address: "Asarwa, Ahmedabad", city: "Ahmedabad", phone: "+91 79 2268 3721", ambulancePhone: "108", isOpen247: true, hasIcu: true, rating: 4.3, specialties: ["Free Emergency", "Burns", "Ortho Trauma", "Snake Bite"], lat: 23.0469, lon: 72.6018 },
  // Chandigarh
  { id: 18, name: "PGI Chandigarh", type: "Govt Super Specialty", address: "Sector 12, Chandigarh", city: "Chandigarh", phone: "+91 172 274 6018", ambulancePhone: "108", isOpen247: true, hasIcu: true, rating: 4.8, specialties: ["Advanced Trauma", "Heart Surgery", "Burns", "Neuro"], lat: 30.7643, lon: 76.7756 },
  // Pune  
  { id: 19, name: "Sassoon General Hospital Pune", type: "Govt Hospital", address: "Near Pune Station, Pune", city: "Pune", phone: "+91 20 2612 0363", ambulancePhone: "108", isOpen247: true, hasIcu: true, rating: 4.3, specialties: ["General Emergency", "Free ICU", "Maternity", "Burns"], lat: 18.5292, lon: 73.8753 },
  // Bhopal
  { id: 20, name: "AIIMS Bhopal", type: "Govt Super Specialty", address: "Saket Nagar, Bhopal", city: "Bhopal", phone: "+91 755 298 4999", ambulancePhone: "108", isOpen247: true, hasIcu: true, rating: 4.7, specialties: ["Multi-Trauma", "Heart Emergency", "Neuro ICU", "Pediatric ICU"], lat: 23.2063, lon: 77.4420 },
  // Generic Pharmacies
  { id: 21, name: "24/7 Jan Aushadhi Medical Store", type: "Pharmacy", address: "Nearest to your area", city: "All India", phone: "1800-180-8080", ambulancePhone: "102", isOpen247: true, hasIcu: false, rating: 4.2, specialties: ["Generic Medicines", "Insulin", "Oxygen Cylinders", "First Aid Kits"], lat: 28.6139, lon: 77.2090 },
  { id: 22, name: "Apollo 24/7 Pharmacy & Blood Bank", type: "Pharmacy + Blood Bank", address: "Available in major cities", city: "All India", phone: "1800-102-0288", ambulancePhone: "1066", isOpen247: true, hasIcu: false, rating: 4.6, specialties: ["All Medicines", "Blood Donor", "Cold Chain Vaccines", "Emergency Meds"], lat: 28.5672, lon: 77.2100 },
];

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("query")?.toLowerCase() || "";
    const city = searchParams.get("city")?.toLowerCase() || "";
    const userLat = parseFloat(searchParams.get("lat") || "0");
    const userLon = parseFloat(searchParams.get("lon") || "0");

    const hasLocation = userLat !== 0 && userLon !== 0;

    let results = ALL_HOSPITALS.map((h) => {
      const distanceKm = hasLocation
        ? haversineDistance(userLat, userLon, h.lat, h.lon)
        : 0;

      return {
        ...h,
        distanceKm,
        latitude: h.lat.toString(),
        longitude: h.lon.toString(),
      };
    });

    // Text filter
    if (query) {
      results = results.filter(
        (h) =>
          h.name.toLowerCase().includes(query) ||
          h.type.toLowerCase().includes(query) ||
          h.specialties.some((s) => s.toLowerCase().includes(query))
      );
    }

    // City filter
    if (city && city !== "all") {
      results = results.filter((h) => h.city.toLowerCase().includes(city));
    }

    // Sort by distance if location is available
    if (hasLocation) {
      results.sort((a, b) => a.distanceKm - b.distanceKm);
    }

    return NextResponse.json({
      success: true,
      hospitals: results,
      userLocation: hasLocation ? { lat: userLat, lon: userLon } : null,
      nationalHelplines: [
        { name: "National Ambulance Service", number: "108", note: "Free 24x7 Ambulance Service" },
        { name: "National Health Portal", number: "102", note: "Maternal & Child Health Triage" },
        { name: "National Emergency Number", number: "112", note: "Police, Fire, Ambulance" },
        { name: "Poison Information (AIIMS)", number: "1800 116 117", note: "Poisoning, Snakebite" },
        { name: "Women Helpline", number: "1091", note: "Safety & Distress" },
      ],
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
