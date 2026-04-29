export const isProd = (): boolean => {
  const { href } = window.location;
  // Return true only if URL is NOT staging AND NOT localhost (any port)
  return !href.includes("staging") && !href.includes("localhost");
};
