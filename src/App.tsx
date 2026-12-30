import { ToastProvider, useToast } from './ui';
import { SettingsProvider } from './lib/settings';
import { useRoute } from './lib/router';
import Shell from './Shell';
import Home from './pages/Home';
import Articles from './pages/Articles';
import PostPage from './pages/PostPage';
import Archive from './pages/Archive';
import About from './pages/About';
import NotFound from './pages/NotFound';

function Routes() {
  const route = useRoute();
  const path = route.path;

  let page;
  if (path === '/' || path === '') page = <Home />;
  else if (path === '/articles') page = <Articles key={route.params.toString()} route={route} />;
  else if (path.startsWith('/post/')) page = <PostPage key={path} slug={decodeURIComponent(path.slice(6))} />;
  else if (path === '/archive') page = <Archive />;
  else if (path === '/about') page = <About route={route} />;
  else page = <NotFound />;

  return <Shell route={route}>{page}</Shell>;
}

export default function App() {
  return (
    <SettingsProvider>
      <ToastProvider position="top-right">
        <Routes />
      </ToastProvider>
    </SettingsProvider>
  );
}
