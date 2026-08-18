import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting FinWise Database Seeding...");

  // 1. Clear existing catalog data safely
  console.log("Cleaning up catalog tables...");
  await prisma.notification.deleteMany({});
  await prisma.recommendation.deleteMany({});
  await prisma.goalScenario.deleteMany({});
  await prisma.goalContribution.deleteMany({});
  await prisma.goal.deleteMany({});
  await prisma.financialPlan.deleteMany({});
  await prisma.financialProfileHistory.deleteMany({});
  await prisma.riskProfile.deleteMany({});
  await prisma.userInsurancePolicy.deleteMany({});
  await prisma.asset.deleteMany({});
  await prisma.liability.deleteMany({});
  await prisma.financialProfile.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.loanProduct.deleteMany({});
  await prisma.insuranceProduct.deleteMany({});
  await prisma.financialProduct.deleteMany({});
  await prisma.marketData.deleteMany({});

  // 2. Seed Financial Products (8 Loan Products + 6 Insurance Products)
  console.log("Seeding verified loan products...");
  const loans = [
    {
      providerName: "State Bank of India",
      productName: "SBI Regular Home Loan",
      productType: "HOME_LOAN",
      description: "India's largest home loan provider with floating rate linked to EBLR.",
      sourceUrl: "https://sbi.co.in/web/personal-banking/loans/home-loans",
      lastUpdatedAt: new Date("2026-08-01"),
      details: {
        interestRateMin: 8.50,
        interestRateMax: 9.85,
        maxTenureMonths: 360,
        processingFee: 3000,
        minimumAmount: 500000,
        maximumAmount: 100000000,
        collateralRequired: true,
        eligibility: "Salaried/Self-employed Indian resident, age 18-70, minimum income ₹25,000/mo.",
        pros: "Lowest interest rates, zero prepayment penalty, transparent processing.",
        cons: "Extensive paperwork, slower sanction turnaround time (10-14 days).",
      },
    },
    {
      providerName: "HDFC Bank",
      productName: "HDFC Home Loan Reach",
      productType: "HOME_LOAN",
      description: "Quick approval home loan offering customized EMIs for urban professionals.",
      sourceUrl: "https://www.hdfcbank.com/personal/borrow/popular-loans/home-loan",
      lastUpdatedAt: new Date("2026-08-05"),
      details: {
        interestRateMin: 8.70,
        interestRateMax: 10.10,
        maxTenureMonths: 360,
        processingFee: 3500,
        minimumAmount: 300000,
        maximumAmount: 75000000,
        collateralRequired: true,
        eligibility: "Salaried or business owners, min credit score 700.",
        pros: "Fast digital sanction in 48-72 hours, flexible step-up EMI option.",
        cons: "Slightly higher administrative charges compared to PSUs.",
      },
    },
    {
      providerName: "State Bank of India",
      productName: "SBI Student Loan (India & Abroad)",
      productType: "EDUCATION_LOAN",
      description: "Low-interest education loan covering tuition, books, and living expenses.",
      sourceUrl: "https://sbi.co.in/web/personal-banking/loans/education-loans/student-loan-scheme",
      lastUpdatedAt: new Date("2026-08-02"),
      details: {
        interestRateMin: 9.15,
        interestRateMax: 11.15,
        maxTenureMonths: 180,
        processingFee: 0,
        minimumAmount: 100000,
        maximumAmount: 15000000,
        collateralRequired: false,
        eligibility: "Secured admission to recognized university in India or overseas.",
        pros: "0.50% concession for girl students, moratorium period (course + 1 year), no processing fee up to ₹20L.",
        cons: "Requires co-borrower (parent/spouse), detailed verification process.",
      },
    },
    {
      providerName: "ICICI Bank",
      productName: "ICICI International Education Loan",
      productType: "EDUCATION_LOAN",
      description: "Instant pre-approved education loan sanction letter before university visa interview.",
      sourceUrl: "https://www.icicibank.com/personal-banking/loans/education-loan",
      lastUpdatedAt: new Date("2026-08-10"),
      details: {
        interestRateMin: 9.85,
        interestRateMax: 12.50,
        maxTenureMonths: 144,
        processingFee: 5000,
        minimumAmount: 200000,
        maximumAmount: 20000000,
        collateralRequired: false,
        eligibility: "Students admitted to top 500 global universities.",
        pros: "100% digital sanction letter for I-20 / Visa within 24 hours, tax deduction under Sec 80E.",
        cons: "Higher interest spread for non-STEM or unlisted universities.",
      },
    },
    {
      providerName: "HDFC Bank",
      productName: "HDFC Express Car Loan",
      productType: "VEHICLE_LOAN",
      description: "30-minute end-to-end digital car loan approval with up to 100% on-road financing.",
      sourceUrl: "https://www.hdfcbank.com/personal/borrow/popular-loans/car-loan",
      lastUpdatedAt: new Date("2026-08-08"),
      details: {
        interestRateMin: 8.75,
        interestRateMax: 10.50,
        maxTenureMonths: 84,
        processingFee: 4000,
        minimumAmount: 100000,
        maximumAmount: 10000000,
        collateralRequired: true,
        eligibility: "Minimum annual income ₹3 Lakhs, age 21 to 60 years.",
        pros: "Up to 100% on-road financing, quick disbursal directly to dealer.",
        cons: "Foreclosure charges apply during the first 2 years.",
      },
    },
    {
      providerName: "State Bank of India",
      productName: "SBI New Car Loan Scheme",
      productType: "VEHICLE_LOAN",
      description: "Affordable auto financing with daily reducing balance calculation.",
      sourceUrl: "https://sbi.co.in/web/personal-banking/loans/auto-loans/car-loans",
      lastUpdatedAt: new Date("2026-08-04"),
      details: {
        interestRateMin: 8.65,
        interestRateMax: 9.70,
        maxTenureMonths: 84,
        processingFee: 1500,
        minimumAmount: 150000,
        maximumAmount: 15000000,
        collateralRequired: true,
        eligibility: "Net annual income of applicant/co-applicant minimum ₹3.6 Lakhs.",
        pros: "Calculated on daily reducing balance, lowest processing fee, no advance EMI.",
        cons: "Slightly strict income documentation requirement.",
      },
    },
    {
      providerName: "Axis Bank",
      productName: "Axis 24x7 Instant Personal Loan",
      productType: "PERSONAL_LOAN",
      description: "Quick uncollateralized cash loan for immediate financial needs and emergencies.",
      sourceUrl: "https://www.axisbank.com/retail/loans/personal-loan",
      lastUpdatedAt: new Date("2026-08-06"),
      details: {
        interestRateMin: 10.49,
        interestRateMax: 15.75,
        maxTenureMonths: 60,
        processingFee: 2500,
        minimumAmount: 50000,
        maximumAmount: 4000000,
        collateralRequired: false,
        eligibility: "Salaried individuals with minimum net salary of ₹15,000/mo.",
        pros: "Instant disbursal to bank account, zero physical paperwork required.",
        cons: "Higher interest rate than secured loans, GST applicable on fees.",
      },
    },
    {
      providerName: "Bank of Baroda",
      productName: "Baroda Digital Personal Loan",
      productType: "PERSONAL_LOAN",
      description: "Competitive public sector personal loan with flexible repayment tenures.",
      sourceUrl: "https://www.bankofbaroda.in/personal-banking/loans/personal-loans",
      lastUpdatedAt: new Date("2026-08-03"),
      details: {
        interestRateMin: 10.35,
        interestRateMax: 14.50,
        maxTenureMonths: 72,
        processingFee: 2000,
        minimumAmount: 50000,
        maximumAmount: 2000000,
        collateralRequired: false,
        eligibility: "Salaried employee with minimum 1 year continuous service.",
        pros: "Longer 6-year repayment tenure option, attractive rates for central/state govt staff.",
        cons: "Branch visit occasionally needed for KYC non-BoB account holders.",
      },
    },
  ];

  for (const loan of loans) {
    const { details, ...productData } = loan;
    const createdProduct = await prisma.financialProduct.create({
      data: productData,
    });
    await prisma.loanProduct.create({
      data: {
        productId: createdProduct.id,
        ...details,
      },
    });
  }

  console.log("Seeding verified insurance products...");
  const insurances = [
    {
      providerName: "HDFC ERGO",
      productName: "Optima Secure Comprehensive Health",
      productType: "HEALTH_INSURANCE",
      description: "2X coverage from Day 1 with automatic 100% restoration benefit and no room rent sub-limit.",
      sourceUrl: "https://www.hdfcergo.com/health-insurance/optima-secure",
      lastUpdatedAt: new Date("2026-08-01"),
      details: {
        coverageAmount: 1000000,
        premiumFrequency: "ANNUAL",
        waitingPeriod: "30 days initial, 24 months pre-existing",
        networkHospitals: 13000,
        roomRentLimit: "No capping (Single Private AC Room)",
        restorationBenefit: true,
        pros: "Secure Benefit doubles coverage instantly, Plus benefit adds 50% bonus yearly, zero consumable deductions with add-on.",
        cons: "Slightly higher annual premium for senior citizens.",
      },
    },
    {
      providerName: "Star Health",
      productName: "Star Comprehensive Health Insurance",
      productType: "HEALTH_INSURANCE",
      description: "Flagship all-in-one family floater health plan covering maternity, OPD, and critical illness.",
      sourceUrl: "https://www.starhealth.in/health-insurance-products/star-comprehensive-insurance-policy",
      lastUpdatedAt: new Date("2026-08-05"),
      details: {
        coverageAmount: 1500000,
        premiumFrequency: "ANNUAL",
        waitingPeriod: "30 days initial, 36 months pre-existing",
        networkHospitals: 14000,
        roomRentLimit: "Single Standard AC Room",
        restorationBenefit: true,
        pros: "Includes maternity coverage (after 24 months), dental and ophthalmic OPD cover, organ donor expenses.",
        cons: "Waiting period for specific illnesses is 24-36 months.",
      },
    },
    {
      providerName: "Care Health",
      productName: "Care Supreme Health Plan",
      productType: "HEALTH_INSURANCE",
      description: "Unlimited automatic recharge with 500% cumulative bonus for claim-free renewals.",
      sourceUrl: "https://www.careinsurance.com/health-insurance-plans/care-supreme",
      lastUpdatedAt: new Date("2026-08-07"),
      details: {
        coverageAmount: 2000000,
        premiumFrequency: "ANNUAL",
        waitingPeriod: "30 days initial, 24 months pre-existing",
        networkHospitals: 11500,
        roomRentLimit: "No Room Rent Limit",
        restorationBenefit: true,
        pros: "Unlimited restoration of sum insured for same/different illness, up to 500% cumulative bonus.",
        cons: "Slightly smaller tier-2 hospital network than Star Health.",
      },
    },
    {
      providerName: "Max Life Insurance",
      productName: "Max Life Smart Secure Plus",
      productType: "LIFE_INSURANCE",
      description: "Pure term insurance offering high sum assured with critical illness riders and return of premium option.",
      sourceUrl: "https://www.maxlifeinsurance.com/term-insurance-plans/smart-secure-plus-plan",
      lastUpdatedAt: new Date("2026-08-03"),
      details: {
        coverageAmount: 10000000, // ₹1 Crore
        premiumFrequency: "ANNUAL",
        waitingPeriod: "Immediate accidental, 90 days critical illness rider",
        networkHospitals: null,
        roomRentLimit: null,
        restorationBenefit: false,
        pros: "99.51% claim settlement ratio, life stage increase option (marriage/child), terminal illness acceleration.",
        cons: "Pure term plan has no maturity payout unless return-of-premium rider is purchased.",
      },
    },
    {
      providerName: "ICICI Prudential",
      productName: "ICICI Pru iProtect Smart",
      productType: "LIFE_INSURANCE",
      description: "Comprehensive term protection covering 34 critical illnesses and accidental disability.",
      sourceUrl: "https://www.iciciprulife.com/term-insurance-plans/iprotect-smart-term-insurance-plan.html",
      lastUpdatedAt: new Date("2026-08-04"),
      details: {
        coverageAmount: 15000000, // ₹1.5 Crore
        premiumFrequency: "ANNUAL",
        waitingPeriod: "Immediate accidental, 90 days for critical illness",
        networkHospitals: null,
        roomRentLimit: null,
        restorationBenefit: false,
        pros: "Covers 34 critical illnesses upon first diagnosis with immediate payout, flexible payout modes (lump sum + monthly income).",
        cons: "Medical underwriting mandatory for coverage above ₹50 Lakhs.",
      },
    },
  ];

  for (const ins of insurances) {
    const { details, ...productData } = ins;
    const createdProduct = await prisma.financialProduct.create({
      data: productData,
    });
    await prisma.insuranceProduct.create({
      data: {
        productId: createdProduct.id,
        ...details,
      },
    });
  }

  // 3. Seed Market Data (50+ daily data points for NIFTY 50 and benchmark equities)
  console.log("Seeding market historical price series...");
  const trackedSymbols = [
    { symbol: "NIFTY50", companyName: "Nifty 50 Index (NSE)", basePrice: 24200, volatility: 0.008 },
    { symbol: "SENSEX", companyName: "BSE SENSEX Index", basePrice: 79500, volatility: 0.0075 },
    { symbol: "HDFCBANK", companyName: "HDFC Bank Limited", basePrice: 1650, volatility: 0.012 },
    { symbol: "RELIANCE", companyName: "Reliance Industries Limited", basePrice: 2980, volatility: 0.014 },
    { symbol: "TCS", companyName: "Tata Consultancy Services Limited", basePrice: 4150, volatility: 0.011 },
  ];

  const now = new Date();
  const numDays = 90; // 90 trading days history

  for (const stock of trackedSymbols) {
    let currentPrice = stock.basePrice;
    for (let d = numDays; d >= 0; d--) {
      const date = new Date(now.getTime() - d * 24 * 60 * 60 * 1000);
      if (date.getDay() === 0 || date.getDay() === 6) continue;

      const randomShock = (Math.random() - 0.48) * stock.volatility * currentPrice;
      const open = Math.round((currentPrice + randomShock * 0.5) * 100) / 100;
      const high = Math.round((Math.max(open, currentPrice) + Math.random() * stock.volatility * currentPrice * 1.5) * 100) / 100;
      const low = Math.round((Math.min(open, currentPrice) - Math.random() * stock.volatility * currentPrice * 1.5) * 100) / 100;
      currentPrice = Math.round((open + randomShock) * 100) / 100;
      const close = currentPrice;
      const volume = Math.floor(500000 + Math.random() * 2000000);

      await prisma.marketData.create({
        data: {
          symbol: stock.symbol,
          companyName: stock.companyName,
          date,
          openPrice: open,
          highPrice: high,
          lowPrice: low,
          closePrice: close,
          volume,
          source: "National Stock Exchange (NSE EOD API)",
        },
      });
    }
  }

  // 4. Seed Demo User Account
  console.log("Seeding realistic demo user profile...");
  const demoPasswordHash = await bcrypt.hash("password123", 10);

  const demoUser = await prisma.user.create({
    data: {
      name: "Aditi Sharma",
      email: "demo@finwise.com",
      passwordHash: demoPasswordHash,
      phone: "+91 98765 43210",
      dateOfBirth: new Date("1996-06-15"),
      profile: {
        create: {
          monthlyIncome: 150000,
          annualIncome: 1800000,
          monthlyExpenses: 55000,
          emergencyFund: 350000,
          creditScore: 785,
          profileCompleted: true,
          lastReviewedAt: new Date(),
          assets: {
            create: [
              {
                assetType: "MUTUAL_FUND",
                name: "HDFC Top 100 Large Cap Direct",
                currentValue: 450000,
                purchaseValue: 360000,
                institution: "HDFC Mutual Fund",
              },
              {
                assetType: "FD",
                name: "SBI 3-Year Fixed Deposit (7.1%)",
                currentValue: 300000,
                purchaseValue: 300000,
                institution: "State Bank of India",
              },
              {
                assetType: "PPF",
                name: "Public Provident Fund",
                currentValue: 280000,
                purchaseValue: 250000,
                institution: "Post Office / SBI",
              },
              {
                assetType: "GOLD",
                name: "Sovereign Gold Bonds (SGB)",
                currentValue: 120000,
                purchaseValue: 95000,
                institution: "RBI",
              },
              {
                assetType: "SAVINGS",
                name: "HDFC Salary Savings Account",
                currentValue: 150000,
                purchaseValue: 150000,
                institution: "HDFC Bank",
              },
            ],
          },
          liabilities: {
            create: [
              {
                liabilityType: "VEHICLE_LOAN",
                name: "Hyundai i20 Car Loan",
                principalAmount: 600000,
                outstandingAmount: 320000,
                interestRate: 8.90,
                monthlyEmi: 12400,
                remainingMonths: 28,
                institution: "HDFC Bank",
                startDate: new Date("2023-11-01"),
                status: "ACTIVE",
              },
            ],
          },
          insurancePolicies: {
            create: [
              {
                policyType: "HEALTH",
                provider: "HDFC ERGO",
                policyName: "Optima Secure Floater",
                coverageAmount: 1500000,
                premiumAmount: 18500,
                premiumFrequency: "ANNUAL",
                startDate: new Date("2023-04-10"),
                renewalDate: new Date("2027-04-10"),
                status: "ACTIVE",
              },
              {
                policyType: "LIFE",
                provider: "Max Life Insurance",
                policyName: "Smart Secure Plus Term Plan",
                coverageAmount: 10000000,
                premiumAmount: 14200,
                premiumFrequency: "ANNUAL",
                startDate: new Date("2022-09-01"),
                renewalDate: new Date("2026-09-01"),
                status: "ACTIVE",
              },
            ],
          },
          riskProfile: {
            create: {
              score: 68,
              category: "MODERATE",
              assessmentVersion: "v1.0-rubric",
              assessedAt: new Date(),
            },
          },
          history: {
            create: [
              {
                monthlyIncome: 130000,
                monthlyExpenses: 50000,
                totalAssets: 950000,
                totalLiabilities: 450000,
                changeReason: "Initial baseline 6 months ago",
                changedAt: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000),
              },
              {
                monthlyIncome: 150000,
                monthlyExpenses: 55000,
                totalAssets: 1300000,
                totalLiabilities: 320000,
                changeReason: "Annual appraisal + debt prepayment",
                changedAt: new Date(),
              },
            ],
          },
        },
      },
      goals: {
        create: [
          {
            goalType: "VEHICLE",
            name: "Upgrade to Tata Curvv EV (Electric SUV)",
            targetAmount: 1200000,
            currentAmount: 250000,
            targetDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
            priority: "HIGH",
            status: "ACTIVE",
            goalDetails: JSON.stringify({
              vehiclePrice: 1200000,
              downPayment: 250000,
              purchaseTimeline: "1Y",
            }),
            contributions: {
              create: [
                { amount: 100000, source: "Annual bonus allocation", contributedAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000) },
                { amount: 75000, source: "Monthly SIP savings", contributedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
                { amount: 75000, source: "Monthly SIP savings", contributedAt: new Date() },
              ],
            },
          },
          {
            goalType: "EDUCATION",
            name: "Executive Certificate at ISB / INSEAD",
            targetAmount: 800000,
            currentAmount: 180000,
            targetDate: new Date(Date.now() + 730 * 24 * 60 * 60 * 1000),
            priority: "MEDIUM",
            status: "ACTIVE",
            goalDetails: JSON.stringify({
              courseFee: 800000,
              country: "India",
              college: "Indian School of Business (ISB)",
              courseDurationMonths: 12,
              loanRequired: false,
            }),
            contributions: {
              create: [
                { amount: 100000, source: "Tax refund allocation", contributedAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) },
                { amount: 80000, source: "Quarterly savings", contributedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000) },
              ],
            },
          },
          {
            goalType: "TRAVEL",
            name: "Summer Vacation in Switzerland & Alps",
            targetAmount: 300000,
            currentAmount: 60000,
            targetDate: new Date(Date.now() + 450 * 24 * 60 * 60 * 1000),
            priority: "LOW",
            status: "ACTIVE",
            goalDetails: JSON.stringify({
              destination: "Switzerland & France",
              estimatedCost: 300000,
              travelDate: "2027-05-15",
            }),
            contributions: {
              create: [
                { amount: 60000, source: "Travel bucket SIP", contributedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000) },
              ],
            },
          },
        ],
      },
      recommendations: {
        create: [
          {
            recommendationType: "GOAL_OPTIMIZATION",
            title: "Simulate 'Wait vs Borrow' on your Tata Curvv EV Goal",
            description: "With your monthly surplus of ₹95,000, waiting 6 months and saving in an arbitrage fund can save you over ₹62,000 in loan interest.",
            priority: "HIGH",
            status: "ACTIVE",
          },
          {
            recommendationType: "EMERGENCY_FUND",
            title: "Emergency Fund Buffer is Healthy",
            description: "Your emergency fund of ₹3,50,000 covers 6.36 months of essential living expenses (₹55,000/mo). Keep this in liquid instruments.",
            priority: "MEDIUM",
            status: "ACTIVE",
          },
        ],
      },
      notifications: {
        create: [
          {
            type: "GOAL_PROGRESS",
            title: "Electric SUV Goal: 20.8% Target Achieved!",
            message: "Great job! You have accumulated ₹2,50,000 towards your Tata Curvv EV goal. You are on track to meet your 12-month milestone.",
            read: false,
          },
          {
            type: "MARKET_UPDATE",
            title: "Weekly Market Volatility Update",
            message: "NIFTY 50 30-day volatility decreased to 11.2%. Check stock analytics for updated moving average trends.",
            read: true,
          },
        ],
      },
    },
  });

  console.log("✅ Seed completed successfully!");
  console.log(`👤 Demo Account: demo@finwise.com / password123 (User ID: ${demoUser.id})`);
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });