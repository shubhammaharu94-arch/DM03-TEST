import type { ExamPaperDefinition, LessonDefinition } from '../types';
import moduleNumberImg from '../assets/images/module_number_finance_1796300823678.jpg';
import moduleMeasuresImg from '../assets/images/module_measures_shape_1796300824667.jpg';
import moduleDataImg from '../assets/images/module_data_handling_1796300825182.jpg';

export const LESSONS: LessonDefinition[] = [
  {
    id: 'lesson-percent-vat',
    title: 'Percentage Discounts, VAT & Price Changes',
    topic: 'Number',
    level: 'Level 1',
    durationMinutes: 15,
    summary:
      'Apply percentage decreases and standard 20% VAT multipliers to household invoices, retail offers, and trade quotes.',
    learningObjective:
      'Calculate successive percentage adjustments accurately using decimal multipliers.',
    formulaLabel: 'Final Price = Base × (1 − Discount) × (1 + VAT)',
    simulationKind: 'percentage_vat',
    challenges: [
      {
        id: 'lpv-1',
        prompt:
          'A trade timber order costs £240 before discount. The supplier applies a 15% trade discount. What is the discounted price before VAT?',
        hint: 'Multiply £240 by 0.85, or find 10% (£24) + 5% (£12) and subtract from £240.',
        inputType: 'number',
        unitPrefix: '£',
        correctAnswer: 204,
        tolerance: 0.01,
        marks: 2,
        workedSolution:
          '15% of £240 = 0.15 × 240 = £36. Discounted price = 240 − 36 = £204.',
      },
      {
        id: 'lpv-2',
        prompt:
          'A plumber quotes £350 excluding VAT. Standard UK VAT is 20%. What is the total invoice price including VAT?',
        hint: 'Add 20% of £350 (which is £70) to £350, or multiply 350 × 1.20.',
        inputType: 'number',
        unitPrefix: '£',
        correctAnswer: 420,
        tolerance: 0.01,
        marks: 2,
        workedSolution:
          '20% of £350 = £70. Total including VAT = 350 + 70 = £420.',
      },
      {
        id: 'lpv-3',
        prompt:
          'A laptop originally priced at £600 is reduced by 25% in a clearance sale, then charged 20% VAT on the sale price. What is the final checkout total?',
        hint: 'First reduce £600 by 25% (£450), then multiply £450 by 1.20.',
        inputType: 'number',
        unitPrefix: '£',
        correctAnswer: 540,
        tolerance: 0.01,
        marks: 3,
        workedSolution:
          'Step 1: Sale price = 600 × 0.75 = £450. Step 2: Add 20% VAT = 450 × 1.20 = £540.',
      },
    ],
  },
  {
    id: 'lesson-ratio-proportion',
    title: 'Ratios, Direct Proportion & Mix Scaling',
    topic: 'Number',
    level: 'Level 2',
    durationMinutes: 18,
    summary:
      'Divide quantities into unequal shares, find single-part unit values, and scale construction mixes or catering batches.',
    learningObjective:
      'Solve multi-step ratio and direct proportion problems in workplace contexts.',
    formulaLabel: '1 Part = Total Quantity ÷ (Parts A + Parts B)',
    simulationKind: 'ratio_mixer',
    challenges: [
      {
        id: 'lrp-1',
        prompt:
          'Mortar is mixed in the ratio 1 : 4 (cement to sand). If a builder needs 35 kg of dry mix in total, how many kilograms of sand are required?',
        hint: 'Total parts = 1 + 4 = 5 parts. Find 1 part (35 ÷ 5), then multiply by 4.',
        inputType: 'number',
        unitSuffix: 'kg',
        correctAnswer: 28,
        tolerance: 0.05,
        marks: 2,
        workedSolution:
          'Total parts = 1 + 4 = 5. One part = 35 ÷ 5 = 7 kg. Sand = 4 × 7 = 28 kg.',
      },
      {
        id: 'lrp-2',
        prompt:
          'Green paint is made by mixing yellow and blue in the ratio 3 : 2. Sam has 18 litres of yellow paint. How many litres of blue paint must he mix to use all the yellow?',
        hint: '3 parts = 18 litres, so 1 part = 6 litres.',
        inputType: 'number',
        unitSuffix: 'L',
        correctAnswer: 12,
        tolerance: 0.05,
        marks: 2,
        workedSolution:
          '3 parts represent 18 litres, so 1 part = 18 ÷ 3 = 6 litres. Blue = 2 × 6 = 12 litres.',
      },
      {
        id: 'lrp-3',
        prompt:
          'A recipe for 8 scones uses 240 g of flour. How many grams of flour are needed for 14 scones?',
        hint: 'Find the flour for 1 scone (240 ÷ 8 = 30 g) and multiply by 14.',
        inputType: 'number',
        unitSuffix: 'g',
        correctAnswer: 420,
        tolerance: 0.5,
        marks: 2,
        workedSolution:
          'Per scone = 240 ÷ 8 = 30 g. For 14 scones = 30 × 14 = 420 g.',
      },
    ],
  },
  {
    id: 'lesson-area-perimeter',
    title: 'Perimeter, Composite Area & Flooring Cost',
    topic: 'Measures & Shape',
    level: 'Level 1',
    durationMinutes: 16,
    summary:
      'Distinguish linear perimeter from square-metre area on rectangular and L-shaped rooms, including wastage allowances.',
    learningObjective:
      'Calculate composite floor areas, skirting lengths, and pack quantities accurately.',
    formulaLabel: 'L-Area = (W × L) − (Cutout W × Cutout L)',
    simulationKind: 'area_floorplan',
    challenges: [
      {
        id: 'lap-1',
        prompt:
          'A rectangular studio measures 6.5 m by 4 m. How many square metres (m²) of laminate flooring are needed to cover the floor?',
        hint: 'Multiply length by width: 6.5 × 4.',
        inputType: 'number',
        unitSuffix: 'm²',
        correctAnswer: 26,
        tolerance: 0.05,
        marks: 2,
        workedSolution: 'Area = 6.5 × 4 = 26 m².',
      },
      {
        id: 'lap-2',
        prompt:
          'An L-shaped hallway fits inside a 6 m by 5 m rectangle with a 2 m by 2 m corner cupboard removed. What is the floor area of the hallway?',
        hint: 'Calculate 6 × 5 and subtract 2 × 2.',
        inputType: 'number',
        unitSuffix: 'm²',
        correctAnswer: 26,
        tolerance: 0.05,
        marks: 3,
        workedSolution:
          'Outer rectangle = 6 × 5 = 30 m². Cutout = 2 × 2 = 4 m². Hallway area = 30 − 4 = 26 m².',
      },
      {
        id: 'lap-3',
        prompt:
          'Flooring packs cover 2.5 m² each and cost £28 per pack. If a room requires 22.5 m² (including wastage), what is the total cost of the packs?',
        hint: 'Divide 22.5 by 2.5 to find the exact number of packs, then multiply by £28.',
        inputType: 'number',
        unitPrefix: '£',
        correctAnswer: 252,
        tolerance: 0.05,
        marks: 3,
        workedSolution:
          'Packs needed = 22.5 ÷ 2.5 = 9 packs. Total cost = 9 × £28 = £252.',
      },
    ],
  },
  {
    id: 'lesson-cylinder-volume',
    title: 'Circles, Cylinder Volume & Litre Capacity',
    topic: 'Measures & Shape',
    level: 'Level 2',
    durationMinutes: 20,
    summary:
      'Use π ≈ 3.142 to compute circular cross-section areas, cylinder volumes in cm³, and conversions into litres.',
    learningObjective:
      'Calculate volumes of cylindrical tanks and convert cubic centimetres to litres (1000 cm³ = 1 L).',
    formulaLabel: 'V = π × r² × h   |   1 Litre = 1,000 cm³',
    simulationKind: 'cylinder_volume',
    challenges: [
      {
        id: 'lcv-1',
        prompt:
          'Using π = 3.14, calculate the area of a circular patio with radius 5 m.',
        hint: 'Area = π × r² = 3.14 × 5 × 5.',
        inputType: 'number',
        unitSuffix: 'm²',
        correctAnswer: 78.5,
        tolerance: 0.2,
        marks: 2,
        workedSolution: 'Area = 3.14 × 5² = 3.14 × 25 = 78.5 m².',
      },
      {
        id: 'lcv-2',
        prompt:
          'A cylindrical oil drum has radius 20 cm and height 50 cm. Using π = 3.14, what is its volume in cm³?',
        hint: 'Multiply 3.14 × 20 × 20 × 50.',
        inputType: 'number',
        unitSuffix: 'cm³',
        correctAnswer: 62800,
        tolerance: 100,
        marks: 3,
        workedSolution:
          'V = 3.14 × 20² × 50 = 3.14 × 400 × 50 = 62,800 cm³.',
      },
      {
        id: 'lcv-3',
        prompt:
          'If a storage container has a volume of 45,000 cm³, how many litres of water does it hold when full?',
        hint: 'Divide cubic centimetres by 1,000.',
        inputType: 'number',
        unitSuffix: 'L',
        correctAnswer: 45,
        tolerance: 0.05,
        marks: 1,
        workedSolution: '45,000 ÷ 1,000 = 45 litres.',
      },
    ],
  },
  {
    id: 'lesson-averages-range',
    title: 'Mean, Median, Mode & Spread (Range)',
    topic: 'Handling Data',
    level: 'Level 1',
    durationMinutes: 14,
    summary:
      'Compare mean, median, and mode across real-world datasets and explain how extreme outliers skew the mean.',
    learningObjective:
      'Compute averages and range accurately and select the most representative average.',
    formulaLabel: 'Mean = Sum ÷ Count   |   Range = Max − Min',
    simulationKind: 'averages_explorer',
    challenges: [
      {
        id: 'lar-1',
        prompt:
          'A courier logged daily deliveries: 18, 22, 20, 26, 14. What is the mean number of deliveries per day?',
        hint: 'Add all 5 numbers together, then divide by 5.',
        inputType: 'number',
        correctAnswer: 20,
        tolerance: 0.05,
        marks: 2,
        workedSolution:
          'Sum = 18 + 22 + 20 + 26 + 14 = 100. Mean = 100 ÷ 5 = 20.',
      },
      {
        id: 'lar-2',
        prompt:
          'Weekly shift hours for 7 staff are: 12, 16, 18, 22, 24, 30, 38. What is the median?',
        hint: 'The values are already ordered; pick the middle (4th) value.',
        inputType: 'number',
        unitSuffix: 'hrs',
        correctAnswer: 22,
        tolerance: 0.01,
        marks: 1,
        workedSolution:
          'With 7 ordered numbers, the 4th value is the median: 22 hours.',
      },
      {
        id: 'lar-3',
        prompt:
          'Five salaries at a small firm are £21k, £22k, £22k, £24k, and £95k. Which average best represents a typical employee wage?',
        hint: 'Notice the £95k outlier pulls the mean sharply upward.',
        inputType: 'choice',
        choices: [
          'Median (£22k) because the £95k outlier skews the mean',
          'Mean (£36.8k) because it includes every salary',
          'Range (£74k) because it shows the spread',
        ],
        correctAnswer: 'Median (£22k) because the £95k outlier skews the mean',
        marks: 2,
        workedSolution:
          'The £95k executive salary is an extreme outlier, inflating the mean to £36.8k. The median (£22k) reflects the typical staff wage.',
      },
    ],
  },
  {
    id: 'lesson-probability-tables',
    title: 'Two-Way Tables & Experimental Probability',
    topic: 'Handling Data',
    level: 'Level 2',
    durationMinutes: 17,
    summary:
      'Extract totals from two-way contingency tables and express compound probabilities as simplified fractions, decimals, or percentages.',
    learningObjective:
      'Interpret two-way frequency tables and calculate conditional probabilities on a 0–1 scale.',
    formulaLabel: 'P(Event) = Favourable Outcomes ÷ Total Outcomes',
    simulationKind: 'probability_table',
    challenges: [
      {
        id: 'lpt-1',
        prompt:
          'In a survey of 80 commuters, 28 travel by train and 12 of those train commuters arrived late. What percentage of ALL 80 commuters travelled by train and arrived late?',
        hint: 'Calculate (12 ÷ 80) × 100.',
        inputType: 'number',
        unitSuffix: '%',
        correctAnswer: 15,
        tolerance: 0.1,
        marks: 2,
        workedSolution: '12 ÷ 80 = 0.15 = 15%.',
      },
      {
        id: 'lpt-2',
        prompt:
          'A quality check tests 200 bolts and finds 8 faulty. Express the probability of picking a faulty bolt at random as a decimal.',
        hint: 'Divide 8 by 200.',
        inputType: 'number',
        correctAnswer: 0.04,
        tolerance: 0.005,
        marks: 2,
        workedSolution: 'P(faulty) = 8 ÷ 200 = 0.04.',
      },
      {
        id: 'lpt-3',
        prompt:
          'If 48 out of 120 customers chose contactless payment, what is the probability a random customer did NOT use contactless (as a percentage)?',
        hint: 'First find 120 − 48 = 72 customers, then divide 72 by 120.',
        inputType: 'number',
        unitSuffix: '%',
        correctAnswer: 60,
        tolerance: 0.1,
        marks: 2,
        workedSolution:
          'Non-contactless = 120 − 48 = 72. 72 ÷ 120 = 0.60 = 60%.',
      },
    ],
  },
];

export const EXAM_PAPERS: ExamPaperDefinition[] = [
  {
    id: 'paper-entry3-everyday',
    title: 'Everyday Budgeting, Time & Measurement',
    level: 'Entry 3',
    calculatorAllowed: true,
    durationMinutes: 20,
    totalMarks: 14,
    passMarkPercent: 60,
    description:
      'Entry Level 3 sample assessment covering money totals, change, metric length conversions, and reading simple bar tables.',
    questions: [
      {
        id: 'e3-q1',
        number: 1,
        topic: 'Number',
        marks: 2,
        scenario: 'Grocery Checkout',
        prompt:
          'Maya buys 3 boxes of tea at £2.45 each and 1 loaf of bread at £1.35. How much does she spend in total?',
        inputType: 'number',
        unitPrefix: '£',
        correctAnswer: 8.7,
        tolerance: 0.01,
        workedSolution: '3 × £2.45 = £7.35. Add £1.35 = £8.70.',
      },
      {
        id: 'e3-q2',
        number: 2,
        topic: 'Number',
        marks: 2,
        scenario: 'Cash Change',
        prompt:
          'Maya pays with a £20 note for her £8.70 shopping. How much change should she receive?',
        inputType: 'number',
        unitPrefix: '£',
        correctAnswer: 11.3,
        tolerance: 0.01,
        workedSolution: '£20.00 − £8.70 = £11.30.',
      },
      {
        id: 'e3-q3',
        number: 3,
        topic: 'Measures & Shape',
        marks: 2,
        scenario: 'Train Timetable',
        prompt:
          'A train departs at 09:40 and arrives at 11:15. How many minutes does the journey take?',
        inputType: 'number',
        unitSuffix: 'mins',
        correctAnswer: 95,
        tolerance: 0.5,
        workedSolution: 'From 09:40 to 10:40 is 60 mins. From 10:40 to 11:15 is 35 mins. Total = 95 mins.',
      },
      {
        id: 'e3-q4',
        number: 4,
        topic: 'Measures & Shape',
        marks: 3,
        scenario: 'Garden Fencing',
        prompt:
          'A rectangular flowerbed measures 4 m long and 2.5 m wide. What is the total perimeter around all four sides?',
        inputType: 'number',
        unitSuffix: 'm',
        correctAnswer: 13,
        tolerance: 0.05,
        workedSolution: 'Perimeter = 4 + 2.5 + 4 + 2.5 = 13 m.',
      },
      {
        id: 'e3-q5',
        number: 5,
        topic: 'Handling Data',
        marks: 2,
        scenario: 'Library Book Loans',
        prompt:
          'A library lent 42 books on Monday, 38 on Tuesday, 54 on Wednesday, and 46 on Thursday. What is the total number of books lent across these 4 days?',
        inputType: 'number',
        correctAnswer: 180,
        tolerance: 0.5,
        workedSolution: '42 + 38 + 54 + 46 = 180 books.',
      },
      {
        id: 'e3-q6',
        number: 6,
        topic: 'Handling Data',
        marks: 3,
        scenario: 'Temperature Range',
        prompt:
          'The highest midday temperature this week was 19°C and the lowest overnight temperature was 4°C. What is the range of temperatures?',
        inputType: 'number',
        unitSuffix: '°C',
        correctAnswer: 15,
        tolerance: 0.1,
        workedSolution: 'Range = Highest − Lowest = 19 − 4 = 15°C.',
      },
    ],
  },
  {
    id: 'paper-l1-community-event',
    title: 'Community Event Planning & Travel (Calc)',
    level: 'Level 1',
    calculatorAllowed: true,
    durationMinutes: 30,
    totalMarks: 18,
    passMarkPercent: 60,
    description:
      'Level 1 Section B style paper testing percentage discounts, metric-to-imperial conversions, hall area, and averages.',
    questions: [
      {
        id: 'l1-q1',
        number: 1,
        topic: 'Number',
        marks: 3,
        scenario: 'Hall Booking Deposit',
        prompt:
          'Hiring a community hall costs £320. A charity receives a 15% discount. How much does the charity pay after the discount?',
        inputType: 'number',
        unitPrefix: '£',
        correctAnswer: 272,
        tolerance: 0.05,
        workedSolution: '15% of £320 = £48. £320 − £48 = £272.',
      },
      {
        id: 'l1-q2',
        number: 2,
        topic: 'Number',
        marks: 3,
        scenario: 'Ticket Split',
        prompt:
          'Adult and child tickets are sold in the ratio 3 : 2. If 150 tickets are sold in total, how many are adult tickets?',
        inputType: 'number',
        correctAnswer: 90,
        tolerance: 0.5,
        workedSolution: '5 total parts. 150 ÷ 5 = 30 per part. Adult = 3 × 30 = 90.',
      },
      {
        id: 'l1-q3',
        number: 3,
        topic: 'Measures & Shape',
        marks: 3,
        scenario: 'Tablecloth Coverage',
        prompt:
          'A stage platform is 7.5 m long and 3.2 m wide. What is the area of the stage?',
        inputType: 'number',
        unitSuffix: 'm²',
        correctAnswer: 24,
        tolerance: 0.05,
        workedSolution: 'Area = 7.5 × 3.2 = 24 m².',
      },
      {
        id: 'l1-q4',
        number: 4,
        topic: 'Measures & Shape',
        marks: 3,
        scenario: 'Drinks Dispenser',
        prompt:
          'A catering urn holds 12 litres of juice. How many 250 ml cups can be completely filled from one full urn?',
        inputType: 'number',
        unitSuffix: 'cups',
        correctAnswer: 48,
        tolerance: 0.5,
        workedSolution: '12 litres = 12,000 ml. 12,000 ÷ 250 = 48 cups.',
      },
      {
        id: 'l1-q5',
        number: 5,
        topic: 'Handling Data',
        marks: 3,
        scenario: 'Volunteer Shifts',
        prompt:
          'Six volunteers recorded hours worked: 4, 6, 5, 8, 7, 6. Calculate the mean hours worked per volunteer.',
        inputType: 'number',
        unitSuffix: 'hrs',
        correctAnswer: 6,
        tolerance: 0.05,
        workedSolution: 'Total = 4 + 6 + 5 + 8 + 7 + 6 = 36 hours. Mean = 36 ÷ 6 = 6 hours.',
      },
      {
        id: 'l1-q6',
        number: 6,
        topic: 'Handling Data',
        marks: 3,
        scenario: 'Raffle Probability',
        prompt:
          'A raffle has 200 tickets sold and 5 winning prizes. What is the probability of a single ticket winning a prize (expressed as a percentage)?',
        inputType: 'number',
        unitSuffix: '%',
        correctAnswer: 2.5,
        tolerance: 0.05,
        workedSolution: '5 ÷ 200 = 0.025 = 2.5%.',
      },
    ],
  },
  {
    id: 'paper-l2-section-a-noncalc',
    title: 'Level 2 Section A: Non-Calculator Core',
    level: 'Level 2',
    calculatorAllowed: false,
    durationMinutes: 20,
    totalMarks: 16,
    passMarkPercent: 62,
    description:
      'Authentic Section A Non-Calculator assessment testing fractions, decimal multiplication, reverse percentages, and BIDMAS.',
    questions: [
      {
        id: 'l2a-q1',
        number: 1,
        topic: 'Number',
        marks: 2,
        scenario: 'Order of Operations',
        prompt: 'Calculate the exact value of: 48 − 6 × (3 + 2)',
        inputType: 'number',
        correctAnswer: 18,
        tolerance: 0.01,
        workedSolution: 'Brackets first: 3 + 2 = 5. Multiply: 6 × 5 = 30. Subtract: 48 − 30 = 18.',
      },
      {
        id: 'l2a-q2',
        number: 2,
        topic: 'Number',
        marks: 3,
        scenario: 'Fraction of a Bonus',
        prompt:
          'A team shares a £720 bonus. Operations receives 3/8 of the bonus. How much does Operations receive?',
        inputType: 'number',
        unitPrefix: '£',
        correctAnswer: 270,
        tolerance: 0.05,
        workedSolution: '1/8 of 720 = 90. 3/8 of 720 = 3 × 90 = £270.',
      },
      {
        id: 'l2a-q3',
        number: 3,
        topic: 'Number',
        marks: 3,
        scenario: 'Decimal Pricing',
        prompt: 'Calculate 14.5 × 2.4 without a calculator.',
        inputType: 'number',
        correctAnswer: 34.8,
        tolerance: 0.01,
        workedSolution: '145 × 24 = 3,480. Adjust for two decimal places: 34.8.',
      },
      {
        id: 'l2a-q4',
        number: 4,
        topic: 'Measures & Shape',
        marks: 3,
        scenario: 'Scale Map Distance',
        prompt:
          'On a 1 : 25,000 map, a footpath measures 8 cm. How many kilometres is the actual footpath?',
        inputType: 'number',
        unitSuffix: 'km',
        correctAnswer: 2,
        tolerance: 0.01,
        workedSolution:
          '8 × 25,000 = 200,000 cm. 200,000 ÷ 100 = 2,000 m = 2 km.',
      },
      {
        id: 'l2a-q5',
        number: 5,
        topic: 'Handling Data',
        marks: 2,
        scenario: 'Median Audit',
        prompt:
          'Find the median of these response times (in seconds): 14, 9, 21, 12, 18, 15.',
        inputType: 'number',
        unitSuffix: 's',
        correctAnswer: 14.5,
        tolerance: 0.05,
        workedSolution:
          'Order: 9, 12, 14, 15, 18, 21. Middle two are 14 and 15. Median = (14 + 15) ÷ 2 = 14.5 s.',
      },
      {
        id: 'l2a-q6',
        number: 6,
        topic: 'Measures & Shape',
        marks: 3,
        scenario: 'Triangle Area',
        prompt:
          'A triangular roof gable has a base of 9 m and a perpendicular height of 4.6 m. What is its area?',
        inputType: 'number',
        unitSuffix: 'm²',
        correctAnswer: 20.7,
        tolerance: 0.05,
        workedSolution: 'Area = ½ × base × height = 0.5 × 9 × 4.6 = 20.7 m².',
      },
    ],
  },
  {
    id: 'paper-l2-section-b-calc',
    title: 'Level 2 Section B: Business & Engineering (Calc)',
    level: 'Level 2',
    calculatorAllowed: true,
    durationMinutes: 40,
    totalMarks: 24,
    passMarkPercent: 62,
    description:
      'Full Level 2 Section B applied paper covering compound percentage growth, reverse VAT, cylinder capacity, and grouped mean.',
    questions: [
      {
        id: 'l2b-q1',
        number: 1,
        topic: 'Number',
        marks: 3,
        scenario: 'Compound Savings',
        prompt:
          '£2,500 is invested in an account paying 4% compound interest per year. What is the total balance after 2 years?',
        inputType: 'number',
        unitPrefix: '£',
        correctAnswer: 2704,
        tolerance: 0.1,
        workedSolution: '2500 × 1.04² = 2500 × 1.0816 = £2,704.',
      },
      {
        id: 'l2b-q2',
        number: 2,
        topic: 'Number',
        marks: 3,
        scenario: 'Reverse Percentage (Pre-VAT)',
        prompt:
          'A workshop invoice totals £540 INCLUDING 20% VAT. What was the original cost before VAT was added?',
        inputType: 'number',
        unitPrefix: '£',
        correctAnswer: 450,
        tolerance: 0.1,
        workedSolution: '120% = £540, so pre-VAT = 540 ÷ 1.20 = £450.',
      },
      {
        id: 'l2b-q3',
        number: 3,
        topic: 'Number',
        marks: 3,
        scenario: 'Currency & Commission',
        prompt:
          'A supplier converts £800 at £1 = €1.16, with a flat €12 transfer fee deducted after conversion. How many euros arrive?',
        inputType: 'number',
        unitPrefix: '€',
        correctAnswer: 916,
        tolerance: 0.5,
        workedSolution: '800 × 1.16 = €928. Subtract €12 fee = €916.',
      },
      {
        id: 'l2b-q4',
        number: 4,
        topic: 'Measures & Shape',
        marks: 4,
        scenario: 'Cylindrical Tank Capacity',
        prompt:
          'A cylindrical tank has radius 0.5 m and height 1.4 m. Using π = 3.142, calculate its volume in m³ (round to 2 decimal places).',
        inputType: 'number',
        unitSuffix: 'm³',
        correctAnswer: 1.1,
        tolerance: 0.02,
        workedSolution: 'V = 3.142 × 0.5² × 1.4 = 3.142 × 0.25 × 1.4 = 1.0997 ≈ 1.10 m³.',
      },
      {
        id: 'l2b-q5',
        number: 5,
        topic: 'Measures & Shape',
        marks: 3,
        scenario: 'Average Speed',
        prompt:
          'A delivery van travels 147 miles in 2 hours 30 minutes. What is its average speed in mph?',
        inputType: 'number',
        unitSuffix: 'mph',
        correctAnswer: 58.8,
        tolerance: 0.1,
        workedSolution: '2 hrs 30 mins = 2.5 hours. Speed = 147 ÷ 2.5 = 58.8 mph.',
      },
      {
        id: 'l2b-q6',
        number: 6,
        topic: 'Handling Data',
        marks: 4,
        scenario: 'Estimated Mean from Grouped Data',
        prompt:
          'Parcel weights: 10 parcels in 0–2 kg (midpoint 1), 20 parcels in 2–4 kg (midpoint 3), 10 parcels in 4–6 kg (midpoint 5). Estimate the mean weight in kg.',
        inputType: 'number',
        unitSuffix: 'kg',
        correctAnswer: 3,
        tolerance: 0.05,
        workedSolution:
          'Sum = (10×1) + (20×3) + (10×5) = 10 + 60 + 50 = 120 kg. Total parcels = 40. Estimated mean = 120 ÷ 40 = 3 kg.',
      },
      {
        id: 'l2b-q7',
        number: 7,
        topic: 'Handling Data',
        marks: 4,
        scenario: 'Two-Step Probability',
        prompt:
          'A box holds 6 red and 4 blue pens. One pen is picked, NOT replaced, and a second is picked. What is the probability BOTH are red (give your answer as a decimal to 2 d.p.)?',
        inputType: 'number',
        correctAnswer: 0.33,
        tolerance: 0.015,
        workedSolution:
          'P(Red 1st) = 6/10. P(Red 2nd) = 5/9. Combined = (6/10) × (5/9) = 30/90 = 1/3 ≈ 0.33.',
      },
    ],
  },
];

export const LESSON_IMAGES: Record<string, string> = {
  Number: moduleNumberImg,
  'Measures & Shape': moduleMeasuresImg,
  'Handling Data': moduleDataImg,
};
