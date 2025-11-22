// ------------------ Signup ------------------
const signupName = document.getElementById("signupName");
const signupEmail = document.getElementById("signupEmail");
const signupPassword = document.getElementById("signupPassword");
const signupBtn = document.getElementById("signupBtn");
const showLogin = document.getElementById("showLogin");

if(signupBtn){
    let users = JSON.parse(localStorage.getItem("users")) || [];
    signupBtn.addEventListener("click", ()=>{
    const name = signupName.value.trim();
    const email = signupEmail.value.trim();
    const password = signupPassword.value.trim();
    if(!name || !email || !password) return alert("Fill all fields!");
    if(users.find(u => u.email===email)) return alert("User exists!");
    users.push({name,email,password});
    localStorage.setItem("users",JSON.stringify(users));
    alert("Signup successful! Login now.");
    window.location.href = "login.html";
    });
    if(showLogin) showLogin.addEventListener("click",()=>{window.location.href="login.html";});
}

// ------------------ Login ------------------
const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");
const loginBtn = document.getElementById("loginBtn");
const showSignup = document.getElementById("showSignup");

if(loginBtn){
    let users = JSON.parse(localStorage.getItem("users")) || [];
    loginBtn.addEventListener("click", ()=>{
    const email = loginEmail.value.trim();
    const password = loginPassword.value.trim();
    const user = users.find(u => u.email===email && u.password===password);
    if(!user) return alert("Invalid credentials!");
    localStorage.setItem("currentUser",JSON.stringify(user));
    window.location.href = "feed.html";
    });
    if(showSignup) showSignup.addEventListener("click",()=>{window.location.href="signup.html";});
}

// ------------------ Feed ------------------
const feedWelcomeUser = document.getElementById("feedWelcomeUser");
const logoutBtn = document.getElementById("logoutBtn");
const feedPostText = document.getElementById("feedPostText");
const feedPostImage = document.getElementById("feedPostImage");
const feedPostBtn = document.getElementById("feedPostBtn");
const feedPostsContainer = document.getElementById("feedPostsContainer");
const feedSearch = document.getElementById("feedSearch");
const feedSearchBtn = document.getElementById("feedSearchBtn"); // button search
const feedSort = document.getElementById("feedSort");
const themeToggle = document.getElementById("themeToggle");

if(feedWelcomeUser){
    let currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if(!currentUser) window.location.href = "login.html";
    feedWelcomeUser.textContent = `Welcome, ${currentUser.name}`;

  // Logout
    logoutBtn.addEventListener("click", ()=>{
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
    });

  // Dark/Light mode
    themeToggle.addEventListener("click", ()=>{
    document.body.classList.toggle("dark-mode");
    themeToggle.textContent = document.body.classList.contains("dark-mode") ? "☀️ Light Mode" : "🌙 Dark Mode";
    });

  // Posts
    let feedPosts = JSON.parse(localStorage.getItem("posts")) || [];

    function saveFeedPosts(){localStorage.setItem("posts",JSON.stringify(feedPosts));}

    function renderPosts(){
    let postsToShow = [...feedPosts];
    const searchText = feedSearch.value.trim().toLowerCase();
    if(searchText) postsToShow = postsToShow.filter(p => p.text.toLowerCase().includes(searchText));

    const sortVal = feedSort.value;
    if(sortVal === "latest") postsToShow.sort((a,b)=>b.id-a.id);
    else if(sortVal === "oldest") postsToShow.sort((a,b)=>a.id-b.id);
    else if(sortVal === "mostLiked") postsToShow.sort((a,b)=>b.likes-a.likes);

    feedPostsContainer.innerHTML = "";

    postsToShow.forEach(post=>{
        const div = document.createElement("div");
        div.className = "post card";

      // Reactions HTML
        const reactionsHTML = ["😂","👍","😢","🔥"].map(r=>{
        const count = post.reactions[r] || 0;
        return `<span class="reactionBtn" data-reaction="${r}">${r} ${count}</span>`;
        }).join(" ");

        div.innerHTML = `
        <div class="post-header">
            <div class="avatar"></div>
            <div class="user-info">
            <strong>${post.user}</strong>
            <small>${post.time}</small>
            </div>
        </div>
        <p class="postText">${post.text}</p>
        ${post.image ? `<img src="${post.image}" alt="Post Image">` : ""}
        <div class="post-actions">
            <span class="likeBtn">${post.isLiked ? '❤️' : '🤍'} ${post.likes}</span>
            <span class="editBtn">✏️ Edit</span>
            <span class="deleteBtn">🗑️ Delete</span>
        </div>
        <div class="post-reactions">${reactionsHTML}</div>
        `;

      // Like
        div.querySelector(".likeBtn").addEventListener("click", ()=>{
        post.isLiked = !post.isLiked;
        post.likes += post.isLiked ? 1 : -1;
        saveFeedPosts(); renderPosts();
        });

      // Edit
        div.querySelector(".editBtn").addEventListener("click", ()=>{
        const newText = prompt("Edit your post:", post.text);
        if(newText !== null && newText.trim()!==""){
            post.text = newText.trim();
            saveFeedPosts(); renderPosts();
        }
        });

      // Delete
        div.querySelector(".deleteBtn").addEventListener("click", ()=>{
        if(confirm("Delete this post?")){
            feedPosts = feedPosts.filter(p=>p.id!==post.id);
            saveFeedPosts(); renderPosts();
        }
        });

      // Reactions
        div.querySelectorAll(".reactionBtn").forEach(btn=>{
        btn.addEventListener("click", ()=>{
            const r = btn.getAttribute("data-reaction");
            post.reactions[r] = (post.reactions[r] || 0)+1;
            saveFeedPosts(); renderPosts();
        });
        });

        feedPostsContainer.appendChild(div);
    });
    }

  // Create Post
    feedPostBtn.addEventListener("click", ()=>{
    const text = feedPostText.value.trim();
    const image = feedPostImage.value.trim();
    if(!text && !image) return alert("Write something or add image!");
    feedPosts.unshift({
        id: Date.now(),
        user: currentUser.name,
        text,
        image,
        likes:0,
        isLiked:false,
        time:new Date().toLocaleString(),
      reactions:{} // initialize reactions
    });
    saveFeedPosts();
    feedPostText.value=""; feedPostImage.value="";
    renderPosts();
    });

  // Search button click
    feedSearchBtn.addEventListener("click", renderPosts);
    feedSort.addEventListener("change", renderPosts);

    renderPosts();
}
