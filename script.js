document.addEventListener('DOMContentLoaded', () => {

    // --- Authentication Logic ---
    const loginModal = document.getElementById('login-modal');
    const mainDashboard = document.getElementById('main-dashboard');
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const loginEmail = document.getElementById('login-email');
    const loginPassword = document.getElementById('login-password');
    const signupName = document.getElementById('signup-name');
    const signupEmail = document.getElementById('signup-email');
    const signupPassword = document.getElementById('signup-password');
    const showSignupLink = document.getElementById('show-signup');
    const showLoginLink = document.getElementById('show-login');
    const loginHeaderTitle = loginModal.querySelector('.login-header h2');
    const loginHeaderDesc = loginModal.querySelector('.login-header p');
    const logoutBtn = document.querySelector('.nav-item.logout');

    // Init Mock DB
    let usersDB = JSON.parse(localStorage.getItem('eduportal_users')) || [];

    // Onboarding Modal Elements
    const onboardingModal = document.getElementById('onboarding-modal');
    const onboardingForm = document.getElementById('onboarding-form');
    const onboardingBranch = document.getElementById('onboarding-branch');
    const onboardingYear = document.getElementById('onboarding-year');

    // Toggle forms
    if (showSignupLink && showLoginLink) {
        showSignupLink.addEventListener('click', (e) => {
            e.preventDefault();
            loginForm.style.display = 'none';
            signupForm.style.display = 'block';
            loginHeaderTitle.innerHTML = '<i class="fa-solid fa-user-plus"></i> Join EduPortal';
            loginHeaderDesc.textContent = 'Create your student account';
        });

        showLoginLink.addEventListener('click', (e) => {
            e.preventDefault();
            signupForm.style.display = 'none';
            loginForm.style.display = 'block';
            loginHeaderTitle.innerHTML = '<i class="fa-solid fa-graduation-cap"></i> EduPortal';
            loginHeaderDesc.textContent = 'Sign in to access your dashboard';
        });
    }

    // Function to update user profile UI
    const updateProfileUI = (name, email) => {
        // Update header name
        document.querySelector('.student-name').textContent = name;
        
        // Update Profile section name and email
        const profileSectionName = document.querySelector('.profile-header h2');
        if (profileSectionName) profileSectionName.textContent = name;
        
        const profileSectionEmail = document.querySelector('.detail-row:nth-child(2) .detail-value');
        if (profileSectionEmail) profileSectionEmail.textContent = email || 'student@university.edu';
        
        // Update Branch and Year
        const branchEl = document.getElementById('profile-branch');
        const yearEl = document.getElementById('profile-year');
        
        let currentBranch = 'Computer Science Engineering (CSE)';
        if (branchEl) {
            currentBranch = localStorage.getItem('eduportal_user_branch') || 'Computer Science Engineering (CSE)';
            branchEl.textContent = currentBranch;
        }
        if (yearEl) {
            yearEl.textContent = localStorage.getItem('eduportal_user_year') || '1st Year';
        }

        // Re-render dashboard dynamic sections
        if (typeof renderCourses === 'function' && typeof courses !== 'undefined') {
             renderCourses(courses, currentBranch);
        }
        if (typeof window.renderAssignments === 'function') {
             window.renderAssignments(currentBranch);
        }
        if (typeof window.renderTimetable === 'function') {
             window.renderTimetable(currentBranch);
        }
        if (typeof window.renderAttendance === 'function') {
             window.renderAttendance(currentBranch);
        }

        // Update avatar images dynamically with initials
        const formattedName = name.replace(/\s+/g, '+');
        const headerPic = document.querySelector('.profile-menu .profile-pic');
        const largePic = document.querySelector('.profile-header .profile-pic-large');
        
        if (headerPic) headerPic.src = `https://ui-avatars.com/api/?name=${formattedName}&background=4f46e5&color=fff&size=128`;
        if (largePic) largePic.src = `https://ui-avatars.com/api/?name=${formattedName}&background=4f46e5&color=fff&size=200`;
    };

    // Check auth state on load
    const isAuthenticated = localStorage.getItem('eduportal_auth') === 'true';
    if (isAuthenticated) {
        loginModal.style.display = 'none';
        
        const savedBranch = localStorage.getItem('eduportal_user_branch');
        const savedYear = localStorage.getItem('eduportal_user_year');
        
        if (!savedBranch || !savedYear) {
            if (onboardingModal) onboardingModal.style.display = 'flex';
        } else {
            mainDashboard.style.display = 'flex';
        }
        
        // restore user data if available
        const savedName = localStorage.getItem('eduportal_user_name') || 'Student';
        const savedEmail = localStorage.getItem('eduportal_user_email') || '';
        updateProfileUI(savedName, savedEmail);

        // restore extended profile data
        const savedPhone = localStorage.getItem('eduportal_user_phone') || '+91 98765 43210';
        const phoneEl = document.getElementById('profile-phone');
        if (phoneEl) phoneEl.textContent = savedPhone;
    }

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = loginEmail.value.trim();
            const password = loginPassword.value.trim();

            // Validate against Mock DB
            const user = usersDB.find(u => u.email === email && u.password === password);

            if (user) {
                // Successful login
                localStorage.setItem('eduportal_auth', 'true');
                localStorage.setItem('eduportal_user_name', user.name);
                localStorage.setItem('eduportal_user_email', user.email);

                const hasOnboarded = localStorage.getItem('eduportal_user_branch') && localStorage.getItem('eduportal_user_year');

                // Animate out
                loginModal.style.opacity = '0';
                setTimeout(() => {
                    loginModal.style.display = 'none';
                    if (!hasOnboarded) {
                        if (onboardingModal) {
                            onboardingModal.style.display = 'flex';
                            onboardingModal.style.opacity = '1';
                            onboardingModal.style.animation = 'fadeIn 0.3s ease forwards';
                        }
                    } else {
                        mainDashboard.style.display = 'flex';
                        mainDashboard.style.animation = 'slideUp 0.5s ease forwards';
                        updateProfileUI(user.name, user.email);
                    }
                }, 300);
            } else {
                // Error animation
                loginModal.querySelector('.login-card').classList.add('shake');
                setTimeout(() => {
                    loginModal.querySelector('.login-card').classList.remove('shake');
                }, 400);
            }
        });
    }

    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = signupName.value.trim();
            const email = signupEmail.value.trim();
            const password = signupPassword.value.trim();

            // Check if user already exists
            const userExists = usersDB.some(u => u.email === email);
            if (userExists) {
                alert('An account with this email already exists! Please Sign In.');
                return;
            }

            // Register new user
            const newUser = { name, email, password };
            usersDB.push(newUser);
            localStorage.setItem('eduportal_users', JSON.stringify(usersDB));

            // Auto-login after signup
            localStorage.setItem('eduportal_auth', 'true');
            localStorage.setItem('eduportal_user_name', newUser.name);
            localStorage.setItem('eduportal_user_email', newUser.email);

            // Animate out
            loginModal.style.opacity = '0';
            setTimeout(() => {
                loginModal.style.display = 'none';
                if (onboardingModal) {
                    onboardingModal.style.display = 'flex';
                    onboardingModal.style.opacity = '1';
                    onboardingModal.style.animation = 'fadeIn 0.3s ease forwards';
                }
            }, 300);
        });
    }

    if (onboardingForm) {
        onboardingForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const branchVal = onboardingBranch.value;
            const yearVal = onboardingYear.value;
            
            if (branchVal && yearVal) {
                localStorage.setItem('eduportal_user_branch', branchVal);
                localStorage.setItem('eduportal_user_year', yearVal);
                
                onboardingModal.style.opacity = '0';
                setTimeout(() => {
                    onboardingModal.style.display = 'none';
                    mainDashboard.style.display = 'flex';
                    mainDashboard.style.animation = 'slideUp 0.5s ease forwards';
                    
                    const savedName = localStorage.getItem('eduportal_user_name') || 'Student';
                    const savedEmail = localStorage.getItem('eduportal_user_email') || '';
                    updateProfileUI(savedName, savedEmail);
                }, 300);
            }
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('eduportal_auth');
            localStorage.removeItem('eduportal_user_name');
            localStorage.removeItem('eduportal_user_email');

            mainDashboard.style.display = 'none';
            loginModal.style.display = 'flex';
            loginModal.style.opacity = '1';
            loginForm.reset();
            if(signupForm) signupForm.reset();
        });
    }

    // --- Sidebar Navigation Logic ---
    const navItems = document.querySelectorAll('.nav-item:not(.logout)');
    const sections = document.querySelectorAll('.section-content');
    const sidebar = document.getElementById('sidebar');
    const menuBtn = document.getElementById('menu-btn');
    const closeBtn = document.getElementById('close-btn');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();

            // Highlight active nav item
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            // Switch content sections section
            sections.forEach(section => section.classList.remove('active'));
            const targetId = item.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');

            // Handle mobile menu auto-close
            if (window.innerWidth <= 768) {
                sidebar.classList.remove('show');
            }
        });
    });

    // Mobile menu toggles
    menuBtn.addEventListener('click', () => {
        sidebar.classList.add('show');
    });

    closeBtn.addEventListener('click', () => {
        sidebar.classList.remove('show');
    });

    // --- Notification Dropdown ---
    const notifBell = document.getElementById('notification-bell');
    const notifDropdown = document.getElementById('notification-dropdown');

    if (notifBell && notifDropdown) {
        notifBell.addEventListener('click', (e) => {
            e.stopPropagation();
            notifDropdown.classList.toggle('active');
        });

        // Close when clicking outside
        document.addEventListener('click', (e) => {
            if (!notifBell.contains(e.target)) {
                notifDropdown.classList.remove('active');
            }
        });
    }

    // --- Profile Interactions ---
    const editProfileBtn = document.querySelector('.profile-info-card button');
    const editProfileModal = document.getElementById('edit-profile-modal');
    const cancelEditBtn = document.getElementById('cancel-edit-btn');
    const editProfileForm = document.getElementById('edit-profile-form');
    
    // UI elements to update
    const phoneEl = document.getElementById('profile-phone');
    
    // Form Inputs
    const editPhoneInput = document.getElementById('edit-phone');
    const editBranchInput = document.getElementById('edit-branch');
    const editYearInput = document.getElementById('edit-year');

    if (editProfileBtn && editProfileModal) {
        // Open Modal
        editProfileBtn.addEventListener('click', () => {
            // Pre-fill current values
            editPhoneInput.value = phoneEl ? phoneEl.textContent : '';
            
            const branchEl = document.getElementById('profile-branch');
            const yearEl = document.getElementById('profile-year');
            
            if (editYearInput && yearEl) {
                editYearInput.value = yearEl.textContent;
            }
            if (editBranchInput && branchEl) {
                editBranchInput.value = branchEl.textContent;
            }
            
            editProfileModal.style.display = 'flex';
            editProfileModal.style.animation = 'fadeIn 0.3s ease';
        });

        // Close Modal
        cancelEditBtn.addEventListener('click', () => {
            editProfileModal.style.display = 'none';
        });

        // Save Changes
        editProfileForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const newPhone = editPhoneInput.value;
            const newBranch = editBranchInput ? editBranchInput.value : null;
            const newYear = editYearInput ? editYearInput.value : null;

            // Update DOM
            if (phoneEl) phoneEl.textContent = newPhone;
            
            const branchEl = document.getElementById('profile-branch');
            const yearEl = document.getElementById('profile-year');
            
            if (newYear && yearEl) {
                yearEl.textContent = newYear;
                localStorage.setItem('eduportal_user_year', newYear);
            }
            if (newBranch && branchEl) {
                 branchEl.textContent = newBranch;
                 // Save to LocalStorage
                 localStorage.setItem('eduportal_user_branch', newBranch);
                 // Dynamically update UI and courses
                 if (typeof window.renderCourses === 'function' && typeof courses !== 'undefined') {
                     window.renderCourses(courses, newBranch);
                 }
                 if (typeof window.renderAssignments === 'function') {
                     window.renderAssignments(newBranch);
                 }
                 if (typeof window.renderTimetable === 'function') {
                     window.renderTimetable(newBranch);
                 }
                 if (typeof window.renderAttendance === 'function') {
                     window.renderAttendance(newBranch);
                 }
                 if (typeof window.renderAnnouncements === 'function') {
                    const miniContainer = document.querySelector('.announcement-list.limit-view');
                    const fullContainer = document.getElementById('full-announcements-container');
                    window.renderAnnouncements(newBranch, miniContainer, 2);
                    window.renderAnnouncements(newBranch, fullContainer, null);
                 }
            }

            // Save to LocalStorage
            localStorage.setItem('eduportal_user_phone', newPhone);

            // Close Modal
            editProfileModal.style.display = 'none';
        });
    }

    // --- Dynamic Mock Data Setup ---

    // 1. My Courses (Dynamic branch specific)
    const courses = [
        // Common / CSE
        { id: 0, title: 'Intro to Computer Science', instructor: 'Dr. Alan Turing', progress: 85, colorClass: 'primary', icon: 'fa-code', branches: ['Computer Science Engineering (CSE)', 'Information Technology Engineering (IT)', 'Artificial Intelligence & Machine Learning Engineering', 'Data Science Engineering (DS)'], syllabus: ['History of Computing', 'Boolean Logic & Gates', 'Intro to Programming (Python)', 'Basic Data Types'] },
        { id: 1, title: 'Data Structures & Algorithms', instructor: 'Prof. Ada Lovelace', progress: 60, colorClass: 'warning', icon: 'fa-sitemap', branches: ['Computer Science Engineering (CSE)', 'Information Technology Engineering (IT)', 'Artificial Intelligence & Machine Learning Engineering', 'Data Science Engineering (DS)'], syllabus: ['Arrays & Linked Lists', 'Stacks & Queues', 'Trees (BST, AVL)', 'Sorting Algorithms'] },
        { id: 2, title: 'Database Management Systems', instructor: 'Dr. Edgar Codd', progress: 100, colorClass: 'success', icon: 'fa-database', branches: ['Computer Science Engineering (CSE)', 'Information Technology Engineering (IT)', 'Data Science Engineering (DS)'], syllabus: ['Relational Algebra', 'SQL Fundamentals', 'Normalization (1NF-3NF)', 'Transaction Management'] },
        { id: 3, title: 'Web Development Bootcamp', instructor: 'Tim Berners-Lee', progress: 40, colorClass: 'info', icon: 'fa-laptop-code', branches: ['Computer Science Engineering (CSE)', 'Information Technology Engineering (IT)'], syllabus: ['HTML5 & Semantic Web', 'CSS Flexbox & Grid', 'JavaScript DOM Manipulation', 'React Basics'] },
        // ECE / EEE
        { id: 4, title: 'Microprocessors & Microcontrollers', instructor: 'Dr. Moore', progress: 75, colorClass: 'primary', icon: 'fa-microchip', branches: ['Electronics and Communication Engineering (ECE)', 'Electrical and electronics engineering (EEE)', 'Computer Science Engineering (CSE)'], syllabus: ['8085 Architecture', 'Assembly Language', 'Interfacing Peripherals', 'ARM Processors'] },
        { id: 5, title: 'Signals and Systems', instructor: 'Prof. Nyquist', progress: 45, colorClass: 'warning', icon: 'fa-wave-square', branches: ['Electronics and Communication Engineering (ECE)', 'Electrical and electronics engineering (EEE)'], syllabus: ['Continuous-Time Signals', 'Fourier Transforms', 'Z-Transforms', 'Sampling Theorem'] },
        { id: 6, title: 'Electric Circuits', instructor: 'Dr. Ohm', progress: 90, colorClass: 'success', icon: 'fa-plug', branches: ['Electronics and Communication Engineering (ECE)', 'Electrical and electronics engineering (EEE)', 'Mechanical Engineering (MECH)'], syllabus: ['Kirchhoff’s Laws', 'Network Theorems', 'AC Circuits', 'Three-Phase Systems'] },
        // Mechanical / Civil
        { id: 7, title: 'Engineering Mechanics', instructor: 'Prof. Newton', progress: 60, colorClass: 'info', icon: 'fa-gear', branches: ['Mechanical Engineering (MECH)', 'Civil Engineering (CIVIL)'], syllabus: ['Statics of Particles', 'Friction', 'Dynamics', 'Kinematics of Rigid Bodies'] },
        { id: 8, title: 'Thermodynamics', instructor: 'Dr. Carnot', progress: 30, colorClass: 'danger', icon: 'fa-fire', branches: ['Mechanical Engineering (MECH)'], syllabus: ['Laws of Thermodynamics', 'Properties of Pure Substances', 'Heat Engines', 'Entropy'] },
        { id: 9, title: 'Structural Analysis', instructor: 'Prof. Euler', progress: 80, colorClass: 'primary', icon: 'fa-building', branches: ['Civil Engineering (CIVIL)'], syllabus: ['Analysis of Trusses', 'Bending Moments', 'Deflection of Beams', 'Matrix Methods'] },
        // AI / ML / DS
        { id: 10, title: 'Artificial Intelligence', instructor: 'John McCarthy', progress: 15, colorClass: 'danger', icon: 'fa-brain', branches: ['Computer Science Engineering (CSE)', 'Artificial Intelligence & Machine Learning Engineering', 'Data Science Engineering (DS)'], syllabus: ['Search Algorithms (A*)', 'Minimax & Game Trees', 'Machine Learning Intro', 'Neural Networks'] },
        { id: 11, title: 'Applied Data Science', instructor: 'Dr. Tukey', progress: 50, colorClass: 'success', icon: 'fa-chart-pie', branches: ['Data Science Engineering (DS)', 'Artificial Intelligence & Machine Learning Engineering', 'Information Technology Engineering (IT)'], syllabus: ['Data Cleaning', 'Exploratory Data Analysis', 'Statistical Inference', 'Data Visualization'] },
        // Common to All
        { id: 12, title: 'Engineering Mathematics', instructor: 'Dr. Gauss', progress: 95, colorClass: 'primary', icon: 'fa-calculator', branches: ['Computer Science Engineering (CSE)', 'Information Technology Engineering (IT)', 'Data Science Engineering (DS)', 'Artificial Intelligence & Machine Learning Engineering', 'Electronics and Communication Engineering (ECE)', 'Electrical and electronics engineering (EEE)', 'Mechanical Engineering (MECH)', 'Civil Engineering (CIVIL)'], syllabus: ['Linear Algebra', 'Calculus', 'Differential Equations', 'Probability & Statistics'] }
    ];

    const coursesContainer = document.getElementById('courses-container');
    
    // Make renderCourses global so it can be called by updateProfileUI
    window.renderCourses = (courseList, targetBranch = null) => {
        if (!coursesContainer) return;
        coursesContainer.innerHTML = ''; // Clear existing
        
        let filteredCourses = courseList;
        if (targetBranch) {
            filteredCourses = courseList.filter(c => c.branches && c.branches.includes(targetBranch));
        }

        if (filteredCourses.length === 0) {
            coursesContainer.innerHTML = '<p style="color: var(--secondary); margin-top: 20px;">No courses found for this branch.</p>';
            return;
        }

        filteredCourses.forEach(course => {
            coursesContainer.innerHTML += `
                <div class="card course-card">
                    <div class="course-img">
                        <i class="fa-solid ${course.icon}"></i>
                    </div>
                    <div class="course-content">
                        <h3 class="course-title">${course.title}</h3>
                        <div class="course-instructor">
                            <i class="fa-solid fa-user-tie"></i> ${course.instructor}
                        </div>
                        <div class="course-progress">
                            <div class="progress-header">
                                <span>Progress</span>
                                <span>${course.progress}%</span>
                            </div>
                            <div class="progress-bar-bg">
                                <div class="progress-bar-fill ${course.colorClass}" style="width: 0%;" data-width="${course.progress}%"></div>
                            </div>
                        </div>
                        <button class="btn btn-outline btn-block curr-btn" data-course-id="${course.id}">View Curriculum</button>
                    </div>
                </div>
            `;
        });

        // Trigger animation bounds
        setTimeout(() => {
            document.querySelectorAll('.course-progress .progress-bar-fill').forEach(bar => {
                if (bar.dataset.width) {
                    bar.style.width = bar.dataset.width;
                }
            });
        }, 50);
        
        // Attach Modal Listeners
        document.querySelectorAll('.curr-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.getAttribute('data-course-id'));
                openCurriculum(id);
            });
        });
    }; // End global window.renderCourses function

    // Initial render call on load based on current branch
    const initialBranch = localStorage.getItem('eduportal_user_branch') || 'Computer Science Engineering (CSE)';
    if (typeof window.renderCourses === 'function') {
        window.renderCourses(courses, initialBranch);
    }

    // Search Filtering Logic
    const searchInput = document.getElementById('global-search');
    const coursesNavBtn = document.querySelector('.nav-item[data-target="courses-section"]');
    
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            const currentBranch = localStorage.getItem('eduportal_user_branch') || 'Computer Science Engineering (CSE)';
            
            // Auto click directly to "My Courses" tab if tying into search box and not already there
            if (query.trim().length > 0 && coursesNavBtn && !coursesNavBtn.classList.contains('active')) {
                coursesNavBtn.click();
            }
            
            // Filter by branch first, then by search query
            const branchCourses = courses.filter(c => c.branches && c.branches.includes(currentBranch));
            const filtered = branchCourses.filter(c => 
                c.title.toLowerCase().includes(query) || 
                c.instructor.toLowerCase().includes(query)
            );
            
            // Re-use internal render mechanics but skip branch filtering inside since we just did it
            if (!coursesContainer) return;
            coursesContainer.innerHTML = ''; 
            if (filtered.length === 0) {
                coursesContainer.innerHTML = '<p style="color: var(--secondary); margin-top: 20px;">No courses found matching that search.</p>';
            } else {
                window.renderCourses(filtered, null); // null avoids double-filtering
            }
        });
    }

    // Curriculum Modal Logic
    const currModal = document.getElementById('curriculum-modal');
    const closeCurrBtn = document.getElementById('close-curr-btn');
    
    const openCurriculum = (courseId) => {
        const course = courses.find(c => c.id === courseId);
        if (!course) return;

        document.getElementById('curr-modal-title').textContent = course.title;
        document.getElementById('curr-modal-instructor').innerHTML = `<i class="fa-solid fa-user-tie"></i> ${course.instructor}`;
        
        const listContainer = document.getElementById('curr-modal-list');
        listContainer.innerHTML = course.syllabus.map(item => `<li>${item}</li>`).join('');

        currModal.style.display = 'flex';
        currModal.style.animation = 'fadeIn 0.3s ease';
    };

    if (closeCurrBtn) {
        closeCurrBtn.addEventListener('click', () => {
            currModal.style.display = 'none';
        });
    }

    // Dynamic Date Setup (Current Month/Year)
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const currentDate = new Date();
    const currentMonthStr = monthNames[currentDate.getMonth()];
    const currentYearStr = currentDate.getFullYear();

    // 2. Assignments Area (Dynamic by branch)
    const assignments = [
        { title: 'Build a Portfolio Website', subject: 'Web Development', dueDate: `15 ${currentMonthStr} ${currentYearStr}`, status: 'Pending', branches: ['Computer Science Engineering (CSE)', 'Information Technology Engineering (IT)'] },
        { title: 'Binary Search Tree Implementation', subject: 'Data Structures', dueDate: `18 ${currentMonthStr} ${currentYearStr}`, status: 'Pending', branches: ['Computer Science Engineering (CSE)', 'Information Technology Engineering (IT)', 'Artificial Intelligence & Machine Learning Engineering', 'Data Science Engineering (DS)'] },
        { title: 'ER Diagram for Hospital System', subject: 'DBMS', dueDate: `10 ${currentMonthStr} ${currentYearStr}`, status: 'Completed', branches: ['Computer Science Engineering (CSE)', 'Information Technology Engineering (IT)', 'Data Science Engineering (DS)'] },
        { title: 'Process Scheduling Algorithms', subject: 'Operating Systems', dueDate: `20 ${currentMonthStr} ${currentYearStr}`, status: 'Pending', branches: ['Computer Science Engineering (CSE)', 'Information Technology Engineering (IT)', 'Data Science Engineering (DS)'] },
        { title: 'Machine Learning Basics Quiz', subject: 'Artificial Intelligence', dueDate: `05 ${currentMonthStr} ${currentYearStr}`, status: 'Completed', branches: ['Computer Science Engineering (CSE)', 'Artificial Intelligence & Machine Learning Engineering', 'Data Science Engineering (DS)'] },
        // ECE/EEE Assignments
        { title: '8085 Assembly Code Assignment', subject: 'Microprocessors & Microcontrollers', dueDate: `12 ${currentMonthStr} ${currentYearStr}`, status: 'Pending', branches: ['Electronics and Communication Engineering (ECE)', 'Electrical and electronics engineering (EEE)', 'Computer Science Engineering (CSE)'] },
        { title: 'Fourier Transform Worksheet', subject: 'Signals and Systems', dueDate: `15 ${currentMonthStr} ${currentYearStr}`, status: 'Completed', branches: ['Electronics and Communication Engineering (ECE)', 'Electrical and electronics engineering (EEE)'] },
        { title: 'Op-Amp Circuit Design', subject: 'Electric Circuits', dueDate: `18 ${currentMonthStr} ${currentYearStr}`, status: 'Pending', branches: ['Electronics and Communication Engineering (ECE)', 'Electrical and electronics engineering (EEE)', 'Mechanical Engineering (MECH)'] },
        // Civil/Mechanical
        { title: 'Truss Analysis Problem Set', subject: 'Structural Analysis', dueDate: `20 ${currentMonthStr} ${currentYearStr}`, status: 'Pending', branches: ['Civil Engineering (CIVIL)'] },
        { title: 'Thermodynamics Heat Engine Calc', subject: 'Thermodynamics', dueDate: `22 ${currentMonthStr} ${currentYearStr}`, status: 'Pending', branches: ['Mechanical Engineering (MECH)'] },
        // Common
        { title: 'Differential Equations Set 4', subject: 'Engineering Mathematics', dueDate: `25 ${currentMonthStr} ${currentYearStr}`, status: 'Completed', branches: ['Computer Science Engineering (CSE)', 'Information Technology Engineering (IT)', 'Data Science Engineering (DS)', 'Artificial Intelligence & Machine Learning Engineering', 'Electronics and Communication Engineering (ECE)', 'Electrical and electronics engineering (EEE)', 'Mechanical Engineering (MECH)', 'Civil Engineering (CIVIL)'] }
    ];

    const assignmentsTableBody = document.getElementById('assignments-table-body');
    
    window.renderAssignments = (targetBranch) => {
        if (!assignmentsTableBody) return;
        assignmentsTableBody.innerHTML = '';
        
        let filteredAssignments = assignments;
        if (targetBranch) {
            filteredAssignments = assignments.filter(a => a.branches && a.branches.includes(targetBranch));
        }
        
        if (filteredAssignments.length === 0) {
            assignmentsTableBody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--secondary); padding: 2rem;">No outstanding assignments for this branch.</td></tr>';
            return;
        }

        filteredAssignments.forEach(assign => {
            const statusClass = assign.status.toLowerCase() === 'completed' ? 'completed' : 'pending';
            assignmentsTableBody.innerHTML += `
                <tr>
                    <td><strong>${assign.title}</strong></td>
                    <td>${assign.subject}</td>
                    <td>${assign.dueDate}</td>
                    <td><span class="status ${statusClass}">${assign.status}</span></td>
                    <td><button class="btn btn-outline" style="padding: 0.4rem 1rem; font-size: 0.8rem;">View</button></td>
                </tr>
            `;
        });
    };
    
    window.renderAssignments(initialBranch);

    // 3. Announcements logic
    const announcements = [
        { title: 'Mid-Term Exam Schedule Released', date: `12 ${currentMonthStr} ${currentYearStr}`, desc: `The mid-term examination schedule for Spring ${currentYearStr} has been published. Please check the portal for details.`, sender: 'Admin Office', branches: ['Computer Science Engineering (CSE)', 'Information Technology Engineering (IT)', 'Data Science Engineering (DS)', 'Artificial Intelligence & Machine Learning Engineering', 'Electronics and Communication Engineering (ECE)', 'Electrical and electronics engineering (EEE)', 'Mechanical Engineering (MECH)', 'Civil Engineering (CIVIL)'] },
        { title: 'Guest Lecture on AI Integration', date: `10 ${currentMonthStr} ${currentYearStr}`, desc: 'Join us for a special guest lecture on Generative AI by Dr. Smith this Friday at the main auditorium.', sender: 'CS Department', branches: ['Computer Science Engineering (CSE)', 'Information Technology Engineering (IT)', 'Artificial Intelligence & Machine Learning Engineering'] },
        { title: 'System Maintenance Window', date: `08 ${currentMonthStr} ${currentYearStr}`, desc: 'The student portal will be down for scheduled maintenance on Sunday from 2 AM to 4 AM.', sender: 'IT Support', branches: ['Computer Science Engineering (CSE)', 'Information Technology Engineering (IT)', 'Data Science Engineering (DS)', 'Artificial Intelligence & Machine Learning Engineering', 'Electronics and Communication Engineering (ECE)', 'Electrical and electronics engineering (EEE)', 'Mechanical Engineering (MECH)', 'Civil Engineering (CIVIL)'] },
        { title: 'Assignment Deadline Extended', date: `05 ${currentMonthStr} ${currentYearStr}`, desc: 'The deadline for the Web Development portfolio project has been extended by exactly 3 days.', sender: 'Tim Berners-Lee', branches: ['Computer Science Engineering (CSE)', 'Information Technology Engineering (IT)'] },
        { title: 'Embedded Systems Workshop', date: `03 ${currentMonthStr} ${currentYearStr}`, desc: 'Mandatory workshop on Arduino and Raspberry Pi interfacing for 3rd-year students.', sender: 'ECE Department', branches: ['Electronics and Communication Engineering (ECE)', 'Electrical and electronics engineering (EEE)'] },
        { title: 'CAD Design Hackathon', date: `01 ${currentMonthStr} ${currentYearStr}`, desc: 'Register now for the 24-hour CAD design challenge. Prizes up to $500.', sender: 'Mech Department', branches: ['Mechanical Engineering (MECH)', 'Civil Engineering (CIVIL)'] }
    ];

    const miniAnnouncementsContainer = document.querySelector('.announcement-list.limit-view');
    const fullAnnouncementsContainer = document.getElementById('full-announcements-container');

    window.renderAnnouncements = (targetBranch, container, limit) => {
        if (!container) return;
        container.innerHTML = '';
        
        let filteredAnns = announcements;
        if (targetBranch) {
            filteredAnns = announcements.filter(a => a.branches && a.branches.includes(targetBranch));
        }

        if (filteredAnns.length === 0) {
            container.innerHTML = '<p style="color: var(--secondary); margin-top: 20px;">No new announcements for your branch.</p>';
            return;
        }

        const visibleAnns = limit ? filteredAnns.slice(0, limit) : filteredAnns;
        visibleAnns.forEach(ann => {
            container.innerHTML += `
                <div class="announcement-item">
                    <div class="announcement-header">
                        <div class="announcement-title">${ann.title}</div>
                        <div class="announcement-date">${ann.date}</div>
                    </div>
                    <div class="announcement-desc">${ann.desc}</div>
                    <div class="announcement-sender"><i class="fa-solid fa-user-circle"></i> ${ann.sender}</div>
                </div>
            `;
        });
    };

    window.renderAnnouncements(initialBranch, miniAnnouncementsContainer, 2);
    window.renderAnnouncements(initialBranch, fullAnnouncementsContainer, null);

    // 4. Timetable Table Generation (Dynamic by branch, extended to 5 PM)
    const timetablesData = {
        'Computer Science Engineering (CSE)': [
            { time: '09:00 AM - 10:00 AM', mon: 'Web Dev', tue: 'DBMS', wed: 'OS', thu: 'Data Structures', fri: 'AI' },
            { time: '10:00 AM - 11:00 AM', mon: 'Web Dev', tue: 'DBMS', wed: 'OS', thu: 'Data Structures', fri: 'AI' },
            { time: '11:00 AM - 11:30 AM', mon: 'BREAK', tue: 'BREAK', wed: 'BREAK', thu: 'BREAK', fri: 'BREAK' },
            { time: '11:30 AM - 12:30 PM', mon: 'Data Structures', tue: 'Web Dev', wed: 'AI', thu: 'OS', fri: 'DBMS' },
            { time: '12:30 PM - 01:30 PM', mon: 'LUNCH', tue: 'LUNCH', wed: 'LUNCH', thu: 'LUNCH', fri: 'LUNCH' },
            { time: '01:30 PM - 03:00 PM', mon: 'Web Tech Lab', tue: 'DBMS Lab', wed: 'OS Lab', thu: 'Algorithms Lab', fri: 'AI Lab' },
            { time: '03:00 PM - 05:00 PM', mon: 'Library', tue: 'Project Work', wed: 'Sports', thu: 'Library', fri: 'Tech Club' }
        ],
        'Electronics and Communication Engineering (ECE)': [
            { time: '09:00 AM - 10:00 AM', mon: 'Circuits', tue: 'Signals', wed: 'Math', thu: 'Microprocessors', fri: 'Circuits' },
            { time: '10:00 AM - 11:00 AM', mon: 'Circuits', tue: 'Signals', wed: 'Math', thu: 'Microprocessors', fri: 'Circuits' },
            { time: '11:00 AM - 11:30 AM', mon: 'BREAK', tue: 'BREAK', wed: 'BREAK', thu: 'BREAK', fri: 'BREAK' },
            { time: '11:30 AM - 12:30 PM', mon: 'Microprocessors', tue: 'Circuits', wed: 'Signals', thu: 'Math', fri: 'Microprocessors' },
            { time: '12:30 PM - 01:30 PM', mon: 'LUNCH', tue: 'LUNCH', wed: 'LUNCH', thu: 'LUNCH', fri: 'LUNCH' },
            { time: '01:30 PM - 03:00 PM', mon: 'Circuits Lab', tue: 'DSP Lab', wed: 'Micro Lab', thu: 'VLSI Lab', fri: 'Analog Lab' },
            { time: '03:00 PM - 05:00 PM', mon: 'Project Work', tue: 'Library', wed: 'Tech Club', thu: 'Sports', fri: 'Library' }
        ],
        'Mechanical Engineering (MECH)': [
            { time: '09:00 AM - 10:00 AM', mon: 'Mechanics', tue: 'Thermo', wed: 'Math', thu: 'Mechanics', fri: 'Thermo' },
            { time: '10:00 AM - 11:00 AM', mon: 'Mechanics', tue: 'Thermo', wed: 'Math', thu: 'Mechanics', fri: 'Thermo' },
            { time: '11:00 AM - 11:30 AM', mon: 'BREAK', tue: 'BREAK', wed: 'BREAK', thu: 'BREAK', fri: 'BREAK' },
            { time: '11:30 AM - 12:30 PM', mon: 'Thermo', tue: 'Mechanics', wed: 'Math', thu: 'Math', fri: 'Mechanics' },
            { time: '12:30 PM - 01:30 PM', mon: 'LUNCH', tue: 'LUNCH', wed: 'LUNCH', thu: 'LUNCH', fri: 'LUNCH' },
            { time: '01:30 PM - 03:00 PM', mon: 'CAD Lab', tue: 'Thermo Lab', wed: 'Fluid Lab', thu: 'Workshop', fri: 'Mechanics Lab' },
            { time: '03:00 PM - 05:00 PM', mon: 'Workshop', tue: 'Sports', wed: 'Library', thu: 'Project Work', fri: 'Library' }
        ],
        'default': [
            { time: '09:00 AM - 10:00 AM', mon: 'Math', tue: 'Physics', wed: 'Chemistry', thu: 'English', fri: 'Engg Drawing' },
            { time: '10:00 AM - 11:00 AM', mon: 'Math', tue: 'Physics', wed: 'Chemistry', thu: 'English', fri: 'Engg Drawing' },
            { time: '11:00 AM - 11:30 AM', mon: 'BREAK', tue: 'BREAK', wed: 'BREAK', thu: 'BREAK', fri: 'BREAK' },
            { time: '11:30 AM - 12:30 PM', mon: 'Engg Drawing', tue: 'Math', wed: 'Physics', thu: 'Chemistry', fri: 'English' },
            { time: '12:30 PM - 01:30 PM', mon: 'LUNCH', tue: 'LUNCH', wed: 'LUNCH', thu: 'LUNCH', fri: 'LUNCH' },
            { time: '01:30 PM - 03:00 PM', mon: 'Physics Lab', tue: 'Chem Lab', wed: 'Language Lab', thu: 'Drawing Lab', fri: 'Workshop' },
            { time: '03:00 PM - 05:00 PM', mon: 'Sports', tue: 'Library', wed: 'NSS/NCC', thu: 'Library', fri: 'Project Work' }
        ]
    };

    const getSubjectColor = (subject) => {
        const map = {
            'Web Dev': { bg: 'var(--primary-light)', color: 'var(--primary)' },
            'DBMS': { bg: 'var(--info-light)', color: 'var(--info)' },
            'OS': { bg: 'var(--success-light)', color: 'var(--success)' },
            'Data Structures': { bg: 'var(--warning-light)', color: 'var(--warning)' },
            'AI': { bg: 'var(--danger-light)', color: 'var(--danger)' },
            'Circuits': { bg: 'var(--success-light)', color: 'var(--success)' },
            'Signals': { bg: 'var(--warning-light)', color: 'var(--warning)' },
            'Microprocessors': { bg: 'var(--primary-light)', color: 'var(--primary)' },
            'Mechanics': { bg: 'var(--primary-light)', color: 'var(--primary)' },
            'Thermo': { bg: 'var(--danger-light)', color: 'var(--danger)' },
            'Math': { bg: 'var(--info-light)', color: 'var(--info)' },
            'Physics': { bg: 'var(--danger-light)', color: 'var(--danger)' },
            'Chemistry': { bg: 'var(--warning-light)', color: 'var(--warning)' },
            'English': { bg: 'var(--primary-light)', color: 'var(--primary)' },
            'Engg Drawing': { bg: 'var(--success-light)', color: 'var(--success)' },
            'Library': { bg: '#94a3b833', color: '#475569' },
            'Project Work': { bg: '#f472b633', color: '#db2777' },
            'Sports': { bg: '#4ade8033', color: '#16a34a' }
        };
        
        if (subject.endsWith('Lab') || subject === 'Workshop' || subject === 'Lab Session') return { bg: '#c084fc33', color: '#9333ea' };
        if (subject === 'Tech Club' || subject === 'NSS/NCC') return { bg: '#38bdf833', color: '#0284c7' };
        
        return map[subject] || { bg: 'var(--gray-light)', color: 'var(--dark)' };
    };

    const timetableBody = document.getElementById('timetable-body');
    
    window.renderTimetable = (targetBranch) => {
        if (!timetableBody) return;
        timetableBody.innerHTML = '';
        
        // Find timetable or default
        const timetable = timetablesData[targetBranch] || timetablesData['default'];

        timetable.forEach(slot => {
            const isBreak = slot.mon === 'BREAK';
            const isLunch = slot.mon === 'LUNCH';

            if (isBreak) {
                timetableBody.innerHTML += `
                    <tr style="background-color: var(--gray-lighter);">
                        <td><strong>${slot.time}</strong></td>
                        <td colspan="5" style="text-align:center; font-weight:800; color: var(--secondary); letter-spacing: 2px;">SHORT BREAK</td>
                    </tr>
                `;
            } else if (isLunch) {
                timetableBody.innerHTML += `
                    <tr style="background-color: var(--gray-lighter);">
                        <td><strong>${slot.time}</strong></td>
                        <td colspan="5" style="text-align:center; font-weight:800; color: var(--gray); letter-spacing: 2px;">LUNCH BREAK</td>
                    </tr>
                `;
            } else {
                const days = ['mon', 'tue', 'wed', 'thu', 'fri'];
                let tdRow = `<tr><td><strong>${slot.time}</strong></td>`;

                days.forEach(day => {
                    const subj = slot[day];
                    const styles = getSubjectColor(subj);
                    tdRow += `<td><span class="status" style="background-color: ${styles.bg}; color: ${styles.color}; border-radius: 6px; padding: 0.5rem 0.75rem;">${subj}</span></td>`;
                });

                tdRow += '</tr>';
                timetableBody.innerHTML += tdRow;
            }
        });
    };
    
    window.renderTimetable(initialBranch);

    // --- Chart.js Graph Integration ---
    const ctx = document.getElementById('attendanceChart');
    if (ctx) {
        // Doughnut chart showing general attendance
        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Present', 'Absent', 'Excused'],
                datasets: [{
                    label: 'Attendance',
                    data: [85, 10, 5],
                    backgroundColor: [
                        '#10b981', // success
                        '#ef4444', // danger
                        '#f59e0b'  // warning
                    ],
                    borderWidth: 0,
                    hoverOffset: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            font: { family: "'Plus Jakarta Sans', sans-serif", size: 13, weight: '600' },
                            usePointStyle: true,
                            padding: 24,
                            color: '#334155'
                        }
                    },
                    tooltip: {
                        backgroundColor: '#0f172a',
                        titleFont: { family: "'Plus Jakarta Sans', sans-serif", size: 14 },
                        bodyFont: { family: "'Plus Jakarta Sans', sans-serif", size: 14 },
                        padding: 12,
                        cornerRadius: 8,
                        displayColors: true
                    }
                },
                cutout: '72%',
                animation: { animateScale: true, animateRotate: true }
            }
        });
    }

    // Detailed Subject-Wise Attendance Bars
    const attendanceData = {
        'Computer Science Engineering (CSE)': [
            { subject: 'Data Structures & Algorithms', percentage: 90, colorClass: 'success' },
            { subject: 'Database Management Systems', percentage: 95, colorClass: 'success' },
            { subject: 'Operating Systems', percentage: 75, colorClass: 'warning' },
            { subject: 'Web Development', percentage: 100, colorClass: 'primary' },
            { subject: 'Artificial Intelligence', percentage: 60, colorClass: 'danger' }
        ],
        'Electronics and Communication Engineering (ECE)': [
            { subject: 'Microprocessors & Microcontrollers', percentage: 88, colorClass: 'success' },
            { subject: 'Signals and Systems', percentage: 70, colorClass: 'warning' },
            { subject: 'Electric Circuits', percentage: 95, colorClass: 'success' },
            { subject: 'VLSI Design', percentage: 65, colorClass: 'danger' },
            { subject: 'Analog Electronics', percentage: 100, colorClass: 'primary' }
        ],
        'Mechanical Engineering (MECH)': [
            { subject: 'Thermodynamics', percentage: 82, colorClass: 'success' },
            { subject: 'Fluid Mechanics', percentage: 76, colorClass: 'warning' },
            { subject: 'Solid Mechanics', percentage: 90, colorClass: 'success' },
            { subject: 'Machine Design', percentage: 60, colorClass: 'danger' },
            { subject: 'Manufacturing Tech', percentage: 100, colorClass: 'primary' }
        ],
        'default': [
            { subject: 'Engineering Mathematics', percentage: 92, colorClass: 'success' },
            { subject: 'Engineering Physics', percentage: 85, colorClass: 'success' },
            { subject: 'Engineering Chemistry', percentage: 78, colorClass: 'warning' },
            { subject: 'English Communication', percentage: 98, colorClass: 'primary' },
            { subject: 'Engineering Graphics', percentage: 65, colorClass: 'danger' }
        ]
    };

    const attBarsContainer = document.getElementById('attendance-bars-container');
    
    window.renderAttendance = (targetBranch) => {
        if (!attBarsContainer) return;
        attBarsContainer.innerHTML = '';
        
        const attSubjects = attendanceData[targetBranch] || attendanceData['default'];

        attSubjects.forEach(sub => {
            attBarsContainer.innerHTML += `
                <div class="course-progress" style="margin-bottom: 1.5rem">
                    <div class="progress-header">
                        <span style="font-weight: 700; color: var(--dark);">${sub.subject}</span>
                        <span style="font-weight: 800; color: var(--${sub.colorClass});">${sub.percentage}%</span>
                    </div>
                    <div class="progress-bar-bg" style="height: 12px; border-radius: 6px;">
                        <div class="progress-bar-fill ${sub.colorClass}" style="width: 0%; border-radius: 6px;" data-width="${sub.percentage}%"></div>
                    </div>
                </div>
            `;
        });

        // Add small timeout to trigger CSS animations for progress bars
        setTimeout(() => {
            document.querySelectorAll('.progress-bar-fill').forEach(bar => {
                if (bar.dataset.width) {
                    bar.style.width = bar.dataset.width;
                }
            });
        }, 100);
    };

    window.renderAttendance(initialBranch);

});
