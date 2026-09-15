/* One learner, one link. Kept here so the four pages that show people
   (profile, messages, people, the public /u page) cannot drift apart. */
export const profileHref = (name: string) => "/u?u=" + encodeURIComponent(name || "");
