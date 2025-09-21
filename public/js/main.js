document.addEventListener('DOMContentLoaded', () => {
  const menuBtn = document.getElementById('menuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  const menuIcon = document.getElementById('menuIcon');

  const profileBtn = document.getElementById('profileBtn');
  const profileMenu = document.getElementById('profileMenu');

  // --- Mobile Menu Toggle ---
  menuBtn.addEventListener('click', (e) => {
    e.stopPropagation(); // Prevents the window click event from firing immediately
    mobileMenu.classList.toggle('hidden');
    
    // Toggle icon between hamburger and 'X' (times)
    if (mobileMenu.classList.contains('hidden')) {
      menuIcon.classList.remove('fa-times');
      menuIcon.classList.add('fa-bars');
    } else {
      menuIcon.classList.remove('fa-bars');
      menuIcon.classList.add('fa-times');
      // Ensure profile menu is closed when mobile menu opens
      profileMenu.classList.add('hidden', 'opacity-0', 'scale-95');
    }
  });

  // --- Profile Dropdown Toggle ---
  profileBtn.addEventListener('click', (e) => {
    e.stopPropagation(); // Prevents the window click event
    profileMenu.classList.toggle('hidden');
    profileMenu.classList.toggle('opacity-0');
    profileMenu.classList.toggle('scale-95');

    // Ensure mobile menu is closed when profile menu opens
    if (!mobileMenu.classList.contains('hidden')) {
        mobileMenu.classList.add('hidden');
        menuIcon.classList.remove('fa-times');
        menuIcon.classList.add('fa-bars');
    }
  });

  // --- Click Away to Close Menus ---
  window.addEventListener('click', (e) => {
    // Close mobile menu if clicked outside
    if (!mobileMenu.classList.contains('hidden') && !menuBtn.contains(e.target)) {
        mobileMenu.classList.add('hidden');
        menuIcon.classList.remove('fa-times');
        menuIcon.classList.add('fa-bars');
    }

    // Close profile dropdown if clicked outside
    if (!profileMenu.classList.contains('hidden') && !profileBtn.contains(e.target)) {
        profileMenu.classList.add('hidden', 'opacity-0', 'scale-95');
    }
  });
});