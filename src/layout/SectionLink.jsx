/* Links to a section of the home page: '#why' on the home page itself, '/#why' from any other page. */
import { createContext, useContext } from 'react';

const Home = createContext(true);
export const OnHome = Home.Provider;

export function SectionLink({ to, ...rest }) {
  const home = useContext(Home);
  return <a href={home ? to : `/${to}`} {...rest} />;
}
