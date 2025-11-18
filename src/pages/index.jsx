import Layout from "./Layout.jsx";

import Home from "./Home";

import Profile from "./Profile";

import EditProfile from "./EditProfile";

import Gigs from "./Gigs";

import Messages from "./Messages";

import Projects from "./Projects";

import Notifications from "./Notifications";

import Explore from "./Explore";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Home: Home,
    
    Profile: Profile,
    
    EditProfile: EditProfile,
    
    Gigs: Gigs,
    
    Messages: Messages,
    
    Projects: Projects,
    
    Notifications: Notifications,
    
    Explore: Explore,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Home />} />
                
                
                <Route path="/Home" element={<Home />} />
                
                <Route path="/Profile" element={<Profile />} />
                
                <Route path="/EditProfile" element={<EditProfile />} />
                
                <Route path="/Gigs" element={<Gigs />} />
                
                <Route path="/Messages" element={<Messages />} />
                
                <Route path="/Projects" element={<Projects />} />
                
                <Route path="/Notifications" element={<Notifications />} />
                
                <Route path="/Explore" element={<Explore />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}