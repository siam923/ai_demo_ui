export const DEMO_SESSION = {
  user: {
    name: "Sadman  Chowdhury",
    email: "schowdhury@demo.com",
    id: "6826b5ecfcebb",
    userId: "399b0d-5dd5-4135-a1ed-f48dbf9e8",
  },
  expires: "2099-12-31T23:59:59.000Z",
  accessToken: "demotoken",
  refreshToken: "demotoken",
};

export function getDemoSession() {
  return {
    ...DEMO_SESSION,
    user: { ...DEMO_SESSION.user },
  };
}

export async function fetchDemoSession() {
  return getDemoSession();
}


