export type Course = {
  id: string;
  title: string;
  fullText: string;
  slidesContent: { title: string; points: string[] }[];
  audioSummaryText: string;
};

export const coursesData: Course[] = [
  {
    id: '1',
    title: 'Introduction to Photosynthesis',
    fullText: `Photosynthesis is a process used by plants, algae, and certain bacteria to harness energy from sunlight and turn it into chemical energy. This chemical energy is stored in carbohydrate molecules, such as sugars, which are synthesized from carbon dioxide and water. Oxygen is also released as a waste product. Photosynthesis is vital for life on Earth. As well as maintaining the normal level of oxygen in the atmosphere, nearly all life either depends on it directly as a source of energy, or indirectly as the ultimate source of the energy in their food.`,
    slidesContent: [
      {
        title: 'What is Photosynthesis?',
        points: [
          'Process in plants, algae, and some bacteria.',
          'Converts light energy into chemical energy.',
          'Uses sunlight, carbon dioxide, and water.',
        ],
      },
      {
        title: 'Key Products',
        points: [
          'Carbohydrates (sugars) for energy.',
          'Oxygen is released as a byproduct.',
        ],
      },
      {
        title: 'Importance',
        points: [
          'Maintains atmospheric oxygen.',
          'Foundation of most food chains.',
          'Crucial for life on Earth.',
        ],
      },
    ],
    audioSummaryText: `Photosynthesis is how plants make their food. They use sunlight, water, and air to create sugar for energy and release oxygen for us to breathe. It's essential for almost all life on our planet.`,
  },
  {
    id: '2',
    title: 'The Water Cycle',
    fullText: `The water cycle, also known as the hydrologic cycle, describes the continuous movement of water on, above, and below the surface of the Earth. The mass of water on Earth remains fairly constant over time but the partitioning of the water into the major reservoirs of ice, fresh water, saline water and atmospheric water is variable. The water moves from one reservoir to another, such as from river to ocean, or from the ocean to the atmosphere, by the physical processes of evaporation, condensation, precipitation, infiltration, surface runoff, and subsurface flow. In doing so, the water goes through different phases: liquid, solid (ice), and gas (vapor).`,
    slidesContent: [
      {
        title: 'What is the Water Cycle?',
        points: [
          "Continuous movement of Earth's water.",
          'Also called the hydrologic cycle.',
          'Water moves between reservoirs (oceans, ice, atmosphere).',
        ],
      },
      {
        title: 'Main Processes',
        points: [
          'Evaporation: Liquid to gas.',
          'Condensation: Gas to liquid (clouds).',
          'Precipitation: Water falls to Earth (rain, snow).',
          'Collection: Water gathers in rivers, lakes, oceans.',
        ],
      },
      {
        title: 'States of Water',
        points: [
          'Liquid (oceans, rivers)',
          'Solid (ice, glaciers)',
          'Gas (water vapor in the atmosphere)',
        ],
      },
    ],
    audioSummaryText: `The water cycle is Earth's way of recycling water. Water evaporates from oceans, forms clouds, rains back down, and flows back to the ocean. It's a continuous journey between liquid, solid ice, and gas vapor.`,
  },
  {
    id: '3',
    title: 'Basics of Rocket Propulsion',
    fullText: `Rocket propulsion is based on Newton's third law of motion, which states that for every action, there is an equal and opposite reaction. A rocket engine produces thrust by expelling a high-velocity fluid, called a propellant, in one direction. This expulsion creates a reactive force that pushes the rocket in the opposite direction. The two main types of rocket engines are chemical rockets and electric propulsion systems. Chemical rockets, which are the most common, work by a chemical reaction between a fuel and an oxidizer. This reaction produces hot gas that is expanded and accelerated through a nozzle to generate thrust.`,
     slidesContent: [
      {
        title: "Newton's Third Law",
        points: [
          "Core principle: 'equal and opposite reaction'.",
          'Rocket expels mass (propellant) backward.',
          'This creates a forward force (thrust).',
        ],
      },
      {
        title: 'Chemical Rockets',
        points: [
          'Most common type of rocket.',
          'Mixes a fuel and an oxidizer.',
          'The reaction creates hot, high-pressure gas.',
          'Gas is forced out a nozzle to create thrust.',
        ],
      },
    ],
    audioSummaryText: `Rockets work using a simple rule: for every action, there's an equal and opposite reaction. By shooting hot gas out of its back, a rocket pushes itself forward. This is called thrust.`,
  }
];
