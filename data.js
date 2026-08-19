// ============================================
// DATA LAYER
// ============================================

const DATA = {
  caregivers: [
    {
      id: 1,
      name: "Amanda Cole",
      initials: "AC",
      color: "#C1673A",
      tags: ["Dog Walking", "Boarding"],
      rate: "$28/visit",
      rating: 4.9,
      reviews: 38,
      bio: "Five years walking and boarding dogs across the East Side. Certified in pet first-aid, big-dog specialist, and very patient with anxious pups.",
      neighborhood: "East Side"
    },
    {
      id: 2,
      name: "Tobias Ade",
      initials: "TA",
      color: "#7C8B6E",
      tags: ["Pet Sitting", "Grooming"],
      rate: "$35/visit",
      rating: 4.8,
      reviews: 52,
      bio: "Former vet tech turned full-time sitter. I handle medication schedules, senior pets, and post-surgery care with extra attention.",
      neighborhood: "West End"
    },
    {
      id: 3,
      name: "Nora Bellamy",
      initials: "NB",
      color: "#C99A32",
      tags: ["Dog Walking"],
      rate: "$22/visit",
      rating: 5.0,
      reviews: 21,
      bio: "Daily walker for small and medium dogs. I send photo updates every visit so you never have to wonder how the walk went.",
      neighborhood: "Downtown"
    },
    {
      id: 4,
      name: "Femi Oak",
      initials: "FO",
      color: "#9E4F2A",
      tags: ["Boarding", "Pet Sitting"],
      rate: "$55/night",
      rating: 4.7,
      reviews: 64,
      bio: "Overnight boarding in a fenced backyard with two friendly resident dogs. Great for pets who do better with company.",
      neighborhood: "Northside"
    },
    {
      id: 5,
      name: "Camila Reyes",
      initials: "CR",
      color: "#5F6E52",
      tags: ["Grooming"],
      rate: "$45/session",
      rating: 4.9,
      reviews: 29,
      bio: "Mobile grooming — I come to you. Baths, trims, nail care, and de-shedding treatments for dogs and cats.",
      neighborhood: "South Park"
    },
    {
      id: 6,
      name: "Sean Ibrahim",
      initials: "SI",
      color: "#B5533C",
      tags: ["Dog Walking", "Pet Sitting"],
      rate: "$25/visit",
      rating: 4.6,
      reviews: 17,
      bio: "Weekend and evening availability. I'm best with high-energy dogs who need a real run, not just a stroll.",
      neighborhood: "East Side"
    }
  ],

  pets: [
    {
      id: 1,
      name: "Biscuit",
      species: "Dog",
      breed: "Golden Retriever",
      age: "3 years",
      notes: "Feeds twice daily, nervous around bikes, loves the dog park."
    }
  ],

  getCaregiverById(id) {
    return this.caregivers.find(c => c.id === id);
  },

  getCaregiversByTag(tag) {
    if (tag === "All") return this.caregivers;
    return this.caregivers.filter(c => c.tags.includes(tag));
  },

  searchCaregivers(query) {
    const q = query.toLowerCase().trim();
    if (!q) return this.caregivers;
    return this.caregivers.filter(c => 
      c.name.toLowerCase().includes(q) || 
      c.neighborhood.toLowerCase().includes(q)
    );
  },

  addPet(pet) {
    const newPet = {
      id: this.pets.length + 1,
      ...pet
    };
    this.pets.push(newPet);
    return newPet;
  },

  getTags() {
    const tagSet = new Set();
    this.caregivers.forEach(c => c.tags.forEach(t => tagSet.add(t)));
    return ["All", ...Array.from(tagSet)];
  }
};