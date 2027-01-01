export type CardStackProps = {
  /** One card per child, shown in order as the page is scrolled. */
  children: React.ReactNode;
  /** The next section. It slides over the last card, which stays in place behind it. */
  next?: React.ReactNode;
};
