export const resolveUserType = (user) =>
  user?.type ||
  user?.user?.type ||
  user?.data?.type ||
  user?.moreData?.user?.type ||
  user?.moreData?.type ||
  user?.role ||
  null;

export const homeRouteForRole = (role) => {
  if (role === "owner") return "/owner";
  if (role === "admin") return "/admin";
  return "/";
};
