/**
 * Bangla names for categories, divisions and districts. Display only: filters, URLs and API calls
 * keep the English value the server stores.
 */
const PLACES: Record<string, string> = {
  // categories
  Fruit: "ফল",
  Vegetable: "সবজি",
  "Rice & Grain": "চাল ও শস্য",
  Fish: "মাছ",
  "Honey & Dairy": "মধু ও দুগ্ধ",
  Spice: "মসলা",
  // divisions (Dhaka, Chattogram, … also appear as districts below)
  Barishal: "বরিশাল",
  // Dhaka
  Dhaka: "ঢাকা", Faridpur: "ফরিদপুর", Gazipur: "গাজীপুর", Gopalganj: "গোপালগঞ্জ", Kishoreganj: "কিশোরগঞ্জ",
  Madaripur: "মাদারীপুর", Manikganj: "মানিকগঞ্জ", Munshiganj: "মুন্সীগঞ্জ", Narayanganj: "নারায়ণগঞ্জ",
  Narsingdi: "নরসিংদী", Rajbari: "রাজবাড়ী", Shariatpur: "শরীয়তপুর", Tangail: "টাঙ্গাইল",
  // Chattogram
  Bandarban: "বান্দরবান", Brahmanbaria: "ব্রাহ্মণবাড়িয়া", Chandpur: "চাঁদপুর", Chattogram: "চট্টগ্রাম",
  Cumilla: "কুমিল্লা", "Cox's Bazar": "কক্সবাজার", Feni: "ফেনী", Khagrachhari: "খাগড়াছড়ি",
  Lakshmipur: "লক্ষ্মীপুর", Noakhali: "নোয়াখালী", Rangamati: "রাঙ্গামাটি",
  // Rajshahi
  Bogura: "বগুড়া", Chapainawabganj: "চাঁপাইনবাবগঞ্জ", Joypurhat: "জয়পুরহাট", Naogaon: "নওগাঁ",
  Natore: "নাটোর", Pabna: "পাবনা", Rajshahi: "রাজশাহী", Sirajganj: "সিরাজগঞ্জ",
  // Khulna
  Bagerhat: "বাগেরহাট", Chuadanga: "চুয়াডাঙ্গা", Jashore: "যশোর", Jhenaidah: "ঝিনাইদহ", Khulna: "খুলনা",
  Kushtia: "কুষ্টিয়া", Magura: "মাগুরা", Meherpur: "মেহেরপুর", Narail: "নড়াইল", Satkhira: "সাতক্ষীরা",
  // Barishal
  Barguna: "বরগুনা", Bhola: "ভোলা", Jhalokati: "ঝালকাঠি", Patuakhali: "পটুয়াখালী", Pirojpur: "পিরোজপুর",
  // Sylhet
  Habiganj: "হবিগঞ্জ", Moulvibazar: "মৌলভীবাজার", Sunamganj: "সুনামগঞ্জ", Sylhet: "সিলেট",
  // Rangpur
  Dinajpur: "দিনাজপুর", Gaibandha: "গাইবান্ধা", Kurigram: "কুড়িগ্রাম", Lalmonirhat: "লালমনিরহাট",
  Nilphamari: "নীলফামারী", Panchagarh: "পঞ্চগড়", Rangpur: "রংপুর", Thakurgaon: "ঠাকুরগাঁও",
  // Mymensingh
  Jamalpur: "জামালপুর", Mymensingh: "ময়মনসিংহ", Netrokona: "নেত্রকোণা", Sherpur: "শেরপুর",
};

export function placeLabel(name: string): string {
  return PLACES[name] ?? name;
}
