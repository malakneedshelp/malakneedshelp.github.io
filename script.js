  window.loginWin7 = function() {
    const screen = document.getElementById('win7-login-screen');
    
    // Show circular loading indicator (Welcome state)
    const userContainer = screen.querySelector('.win7-user-container');
    userContainer.innerHTML = `
      <div style="display:flex; flex-direction:column; align-items:center; gap:15px;">
        <div class="win7-avatar-frame">
          <div class="win7-avatar">MY</div>
        </div>
        <div class="win7-username" style="font-size:22px; font-weight:300; color:#fff;">Welcome!</div>
        <div class="win7-spinner"></div>
      </div>
    `;
    
    setTimeout(() => {
      // Fade out and slide up
      screen.style.opacity = '0';
      screen.style.transform = 'translateY(-100vh)';
      setTimeout(() => {
        screen.style.display = 'none';
        window.isLoggedIn = true;
        if (window.desktopAgent) {
          window.desktopAgent.show();
          window.desktopAgent.moveTo(window.innerWidth - 220, window.innerHeight - 200);
          window.desktopAgent.speak("Hello! I'm Clippy. Welcome to Malak's AI & Systems Engine! Need help unpacking her capabilities? Click on me to ask questions!");
          window.desktopAgent.play("Greeting");
        }
      }, 800);
    }, 1500);
  };

  window.shutdownWin7 = function() {
    const screen = document.getElementById('win7-login-screen');
    screen.innerHTML = `
      <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; width:100%; background:#000; position:absolute; inset:0; z-index:10000; color:#fff; font-family:'Segoe UI',sans-serif;">
        <div style="font-size:20px; margin-bottom:20px;">Shutting down...</div>
        <button onclick="location.reload()" style="background:#22c55e; border:none; padding:8px 16px; color:#fff; border-radius:4px; font-weight:bold; cursor:pointer;">Restart Portfolio</button>
      </div>
    `;
  };

  // ─── CLOCK ───
  function updateClock() {
    const now = new Date();
    document.getElementById('taskbar-clock').textContent =
      now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  }
  updateClock();
  setInterval(updateClock, 1000);

  // ─── SCROLL REVEAL ───
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        if (e.target.id === 'skills') {
          triggerSkillBarsAnimation();
        }
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  // ─── MS PAINT CANVAS IMPLEMENTATION ───
  const canvas = document.getElementById('paint-canvas');
  const ctx = canvas.getContext('2d');
  const hint = document.getElementById('canvas-hint');
  const coordDisplay = document.getElementById('canvas-coords');

  let drawing = false;
  let currentTool = 'pencil';
  let currentColor = '#000000';
  let lastX = 0;
  let lastY = 0;

  function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }
  
  // Set up event listeners for drawing
  canvas.addEventListener('mousedown', startDrawing);
  canvas.addEventListener('mousemove', draw);
  canvas.addEventListener('mouseup', stopDrawing);
  canvas.addEventListener('mouseout', stopDrawing);

  canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent('mousedown', {
      clientX: touch.clientX,
      clientY: touch.clientY
    });
    canvas.dispatchEvent(mouseEvent);
  });
  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent('mousemove', {
      clientX: touch.clientX,
      clientY: touch.clientY
    });
    canvas.dispatchEvent(mouseEvent);
  });
  canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    const mouseEvent = new MouseEvent('mouseup', {});
    canvas.dispatchEvent(mouseEvent);
  });

  window.addEventListener('resize', resizeCanvas);
  setTimeout(resizeCanvas, 100);

  function startDrawing(e) {
    drawing = true;
    hint.style.opacity = '0';
    setTimeout(() => {
      if(hint.style.opacity === '0') hint.style.display = 'none';
    }, 300);
    
    const rect = canvas.getBoundingClientRect();
    lastX = e.clientX - rect.left;
    lastY = e.clientY - rect.top;
  }

  function draw(e) {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Update coordinates
    coordDisplay.textContent = `${Math.round(x)}, ${Math.round(y)} px`;

    if (!drawing) return;

    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(x, y);

    if (currentTool === 'pencil') {
      ctx.strokeStyle = currentColor;
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (currentTool === 'brush') {
      ctx.strokeStyle = currentColor;
      ctx.lineWidth = 8;
      ctx.stroke();
    } else if (currentTool === 'eraser') {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 16;
      ctx.stroke();
    } else if (currentTool === 'spray') {
      ctx.fillStyle = currentColor;
      // spray simulation
      for (let i = 0; i < 20; i++) {
        const offset = getRandomOffset(10);
        ctx.fillRect(x + offset.x, y + offset.y, 1, 1);
      }
    }

    lastX = x;
    lastY = y;
  }

  function getRandomOffset(radius) {
    const r = Math.random() * radius;
    const angle = Math.random() * Math.PI * 2;
    return {
      x: Math.cos(angle) * r,
      y: Math.sin(angle) * r
    };
  }

  function stopDrawing() {
    drawing = false;
  }

  function setTool(tool) {
    currentTool = tool;
    document.querySelectorAll('.paint-tool').forEach(t => t.classList.remove('active'));
    document.getElementById(`tool-${tool}`).classList.add('active');
  }

  function clearCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    hint.style.display = 'flex';
    hint.style.opacity = '1';
  }

  // Populate Palette Colors
  const colors = [
    '#000000', '#808080', '#800000', '#808000', '#008000', '#008080', '#000080', '#800080', '#808040', '#004040', '#0080ff', '#004080', '#400080', '#804000',
    '#ffffff', '#c0c0c0', '#ff0000', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#ff00ff', '#ffff80', '#00ff80', '#80ffff', '#8080ff', '#ff8000', '#ff80ff'
  ];
  const swatchesGrid = document.getElementById('swatches-grid');
  colors.forEach((color, idx) => {
    const swatch = document.createElement('div');
    swatch.className = `palette-color${idx === 0 ? ' selected' : ''}`;
    swatch.style.backgroundColor = color;
    swatch.onclick = function() {
      document.querySelectorAll('.palette-color').forEach(s => s.classList.remove('selected'));
      swatch.classList.add('selected');
      currentColor = color;
    };
    swatchesGrid.appendChild(swatch);
  });

  // ─── BASKET SKILLS INTERACTION ───
  const skillInfo = {
    javascript: "JavaScript: Client-side logic, interactive DOM components, and lightweight dynamic web animations.",
    python: "Python: Scientific computing, data mining pipelines, PyTorch training, and general ML prototyping.",
    react: "React: Component-based modular frontends, state orchestration, and responsive interfaces.",
    flutter: "Flutter: Native-compiled cross-platform mobile apps, custom animations, and clean state management.",
    html5: "HTML5: Semantic web structure, clean document hierarchy, and accessible DOM elements.",
    css: "CSS: Pixel-perfect system styling, responsive layouts, and smooth transition properties.",
    sql: "SQL: Relational database design, query optimization, indexing, and transactional isolation.",
    figma: "Figma: High-fidelity user interface design prototypes, vector asset layout, and system specs.",
    canva: "Canva: Asset layouts, technical presentation media, and project visual collateral.",
    huggingface: "HuggingFace: Local transformer models loading, NLP classification pipelines, and tokenizers.",
    cpp: "C++: Object-oriented programming, data structures, and optimized algorithm execution.",
    java: "Java: Concurrent object-oriented architectures, algorithmic problem solving, and standard APIs."
  };

  function toggleBasket() {
    const container = document.getElementById('basket-container');
    const isUnpacked = container.classList.toggle('unpacked');
    
    const descBoard = document.getElementById('wafer-desc');
    if (isUnpacked) {
      descBoard.textContent = "Basket unpacked! Hover over individual icons to inspect skill details.";
      triggerSkillBarsAnimation();
    } else {
      descBoard.textContent = "Click the basket to unpack technical capabilities.";
      // Reset progress bars back to zero block display
      document.querySelectorAll('.xp-progress').forEach(bar => bar.innerHTML = '');
    }
  }

  // Hover details for tech icons in the top basket
  document.querySelectorAll('.tech-icon').forEach(icon => {
    icon.addEventListener('mouseenter', (e) => {
      e.stopPropagation(); // Avoid triggering container clicks
      const skillKey = icon.getAttribute('data-skill');
      if (skillInfo[skillKey]) {
        document.getElementById('wafer-desc').textContent = skillInfo[skillKey];
      }
    });

    icon.addEventListener('mouseleave', (e) => {
      e.stopPropagation();
      const container = document.getElementById('basket-container');
      if (container.classList.contains('unpacked')) {
        document.getElementById('wafer-desc').textContent = "Hover over icons to inspect skill details.";
      }
    });

    icon.addEventListener('click', (e) => {
      e.stopPropagation(); // Avoid collapsing/toggling basket on icon click
      const skillKey = icon.getAttribute('data-skill');
      if (skillKey) {
        // Highlight corresponding skill group bar if relevant
        let groupId = 'se';
        if (['python', 'huggingface'].includes(skillKey)) groupId = 'ai';
        else if (['flutter', 'react', 'sql'].includes(skillKey)) groupId = 'ft';
        
        highlightSkillGroup(groupId);
      }
    });
  });

  function highlightSkillGroup(groupId) {
    // Highlight progress bars
    document.querySelectorAll('.skills-group').forEach(g => {
      g.style.border = '2px solid';
      g.style.borderColor = 'var(--win-border-light) var(--win-border-dark) var(--win-border-dark) var(--win-border-light)';
    });
    
    const activeGroup = document.getElementById(`group-${groupId}`);
    if (activeGroup) {
      activeGroup.style.border = '2.5px solid var(--pink)';
      activeGroup.style.transform = 'scale(1.02)';
      setTimeout(() => { activeGroup.style.transform = 'scale(1)'; }, 200);
    }
  }

  // Trigger segmented progress bars filled states
  function triggerSkillBarsAnimation() {
    document.querySelectorAll('.xp-progress').forEach(bar => {
      const val = parseInt(bar.getAttribute('data-value'));
      const blockCount = Math.floor(val / 10);
      bar.innerHTML = ''; // reset
      for(let i = 0; i < 10; i++) {
        const block = document.createElement('div');
        block.className = 'xp-progress-block';
        bar.appendChild(block);
        if (i < blockCount) {
          setTimeout(() => {
            block.classList.add('filled');
          }, i * 80);
        }
      }
    });
  }

  // ─── WINDOWS EXPLORER (PROJECT DETAILS & MODALS) ───
  const projectDatabase = {
    navigui: {
      title: "Navigui Platform",
      role: "Lead Systems & Backend Developer",
      date: "2025",
      tags: ["Flutter", "Node.js", "Express", "PostgreSQL", "Firebase"],
      desc: "Designed and implemented the core system architecture for a student gig economy application. Configured real-time matching query loops in Node.js, mapping student locations against business jobs with optimized indexing. Spearheaded schema normalization in PostgreSQL, minimizing query overhead by 35% during concurrency testing.",
      lang: "PostgreSQL (Query Optimization)",
      code: `-- Optimize spatial index matching for gig searches
CREATE INDEX idx_jobs_location_status 
ON jobs USING gist (coordinates) 
WHERE status = 'OPEN';

-- Fast query fetching closest available jobs
SELECT id, title, pay_rate, 
       (coordinates <-> ST_SetSRID(ST_Point($1, $2), 4326)) AS distance
FROM jobs
WHERE status = 'OPEN'
ORDER BY distance
LIMIT 10;`
    },
    canteen: {
      title: "IntelliCanteen demand forecaster",
      role: "ML & Backend Engineer",
      date: "2024 - 2025",
      tags: ["Python", "PyTorch", "XGBoost", "React", "Flask", "Docker"],
      desc: "Engineered an end-to-end demand-forecasting application predicting canteen customer volume. Constructed a temporal LSTM model alongside gradient-boosted trees, achieving 92% accurate predictions. Served models via a microservices-aligned Flask API, containerized with Docker, yielding a structured ROI savings report that demonstrated a 20% drop in food waste.",
      lang: "Python / PyTorch (LSTM Definition)",
      code: `import torch.nn as nn

class CanteenForecaster(nn.Module):
    def __init__(self, input_dim, hidden_dim, output_dim=1):
        super(CanteenForecaster, self).__init__()
        self.lstm = nn.LSTM(input_dim, hidden_dim, batch_first=True)
        self.fc = nn.Linear(hidden_dim, output_dim)
        
    def forward(self, x):
        # x shape: (batch_size, seq_len, input_dim)
        out, (hn, cn) = self.lstm(x)
        predictions = self.fc(out[:, -1, :]) # Take last sequence step
        return predictions`
    },
    atidal: {
      title: "Atidal Travel System",
      role: "Full-Stack Web Engineer",
      date: "2024",
      tags: ["React", "Express.js", "MongoDB", "Nginx", "TailwindCSS"],
      desc: "Developed a reservation and booking application for a prominent travel agency. Implemented state management using custom hooks, and reduced page load latencies by 40% using lazy loading and asset minimization techniques. Constructed transaction isolation models in MongoDB to prevent double-booking discrepancies during high-traffic intervals.",
      lang: "JavaScript (State Management Isolation)",
      code: `// Custom hook to lock and isolate reservation sessions
import { useState, useEffect } from 'react';

export function useReservationLock(sessionId) {
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    async function acquireLock() {
      const res = await fetch(\`/api/reservations/lock/\${sessionId}\`, { method: 'POST' });
      const data = await res.json();
      setLocked(data.success);
    }
    acquireLock();
  }, [sessionId]);

  return locked;
}`
    },
    phishing: {
      title: "Phishing detector extension",
      role: "ML & Browser Security Engineer",
      date: "2024",
      tags: ["Python", "Transformers (BERT)", "JavaScript", "SHAP", "Chrome Extension API"],
      desc: "Built a Chrome extension enabling non-technical professionals to flag phishing attempts instantly. Fine-tuned a compact DistilBERT model to evaluate header authenticity and link payloads. Incorporated explainable AI metrics (SHAP value arrays) locally within the extension popups to clearly outline risk factors.",
      lang: "Python (Hugging Face Inference Setup)",
      code: `from transformers import pipeline

class PhishingClassifier:
    def __init__(self):
        # Load local fine-tuned DistilBERT weights
        self.classifier = pipeline("text-classification", 
                                   model="./model/phishing-distilbert")
                                   
    def predict(self, email_body: str):
        result = self.classifier(email_body)[0]
        # returns {'label': 'PHISHING', 'score': 0.988}
        return {
            "threat_detected": result['label'] == 'PHISHING',
            "confidence_score": result['score']
        }`
    },
    qantra: {
      title: "Qantra & Traffic density modeling",
      role: "AI Research & Data Engineer",
      date: "2025",
      tags: ["Python", "GNNs", "PyTorch Geometric", "LangChain", "FAISS"],
      desc: "Optimized retrieval mechanics for Qantra, a multilingual RAG system utilizing Dense Embeddings and FAISS chunk indexes. Additionally constructed a traffic flow estimation engine using Graph Convolutional Networks (GCN) to simulate vehicle congestion patterns inside municipal networks.",
      lang: "Python (GCN Node Embedding)",
      code: `import torch
from torch_geometric.nn import GCNConv

class TrafficGCN(torch.nn.Module):
    def __init__(self, num_node_features, hidden_dim):
        super(TrafficGCN, self).__init__()
        self.conv1 = GCNConv(num_node_features, hidden_dim)
        self.conv2 = GCNConv(hidden_dim, 1) # Output speed scalar
        
    def forward(self, data):
        x, edge_index = data.x, data.edge_index
        x = self.conv1(x, edge_index).relu()
        x = self.conv2(x, edge_index)
        return x`
    },
    timetable: {
      title: "ENSIA timetabling search engine",
      role: "Algorithm & Optimization Engineer",
      date: "2024",
      tags: ["Python", "Constraint Satisfaction", "Heuristic Optimization"],
      desc: "Designed and implemented a constraint satisfaction scheduling engine for automated classroom timetabling at ENSIA. Modeled class allocations as variables with domains (times, rooms) and structured hard/soft operational rules. Engineered backtracking search using MRV (Minimum Remaining Values) heuristics to automate schedules for 500+ students.",
      lang: "Python (MRV Heuristic Selection)",
      code: `def select_unassigned_variable(assignment, csp):
    # Minimum Remaining Values Heuristic
    unassigned = [v for v in csp.variables if v not in assignment]
    
    # Sort variables by smallest domain size (remaining valid values)
    return min(
        unassigned,
        key=lambda var: len(get_valid_domain_values(var, assignment, csp))
    )

def get_valid_domain_values(var, assignment, csp):
    # Check constraints and return legal scheduling slots
    return [val for val in csp.domains[var] if is_consistent(var, val, assignment, csp)]`
    }
  };

  function openProject(projectId) {
    const data = projectDatabase[projectId];
    if (!data) return;
    
    // Populate Modal Details
    document.getElementById('modal-title').textContent = `${projectId.toUpperCase()}_Details.exe`;
    document.getElementById('modal-role').textContent = data.role;
    document.getElementById('modal-date').textContent = data.date;
    document.getElementById('modal-desc').textContent = data.desc;
    document.getElementById('modal-lang').textContent = data.lang;
    document.getElementById('modal-code').textContent = data.code.trim();
    
    const techContainer = document.getElementById('modal-tech');
    techContainer.innerHTML = '';
    data.tags.forEach(t => {
      const tag = document.createElement('span');
      tag.className = 'tag-pill';
      tag.textContent = t;
      techContainer.appendChild(tag);
    });

    // Show modal
    document.getElementById('project-modal').style.display = 'block';
    document.getElementById('modal-bd').style.display = 'block';
  }

  function closeProjectModal() {
    document.getElementById('project-modal').style.display = 'none';
    document.getElementById('modal-bd').style.display = 'none';
  }

  // Filter Explorer Items
  function filterProjects(category) {
    document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
    document.getElementById(`filter-${category}`).classList.add('active');

    const main = document.getElementById('explorer-main');
    const items = main.querySelectorAll('.file-item');

    items.forEach(item => {
      const cat = item.getAttribute('data-category');
      if (category === 'all' || cat === category || (category === 'opt' && (cat === 'opt' || cat === 'se'))) {
        item.style.display = 'flex';
      } else {
        item.style.display = 'none';
      }
    });
  }

  // ─── REGISTRY EDITOR (EXPERIENCE TIMELINE) ───
  const registryDb = {
    navigui: [
      { name: "(Default)", type: "REG_SZ", data: "Navigui - Student Gig Economy Startup" },
      { name: "Period", type: "REG_SZ", data: "2025 - Present" },
      { name: "Role", type: "REG_SZ", data: "Lead Systems & Backend Developer" },
      { name: "Frameworks", type: "REG_SZ", data: "Flutter, Express.js, PostgreSQL" },
      { name: "Accomplishment_1", type: "REG_SZ", data: "Architected relational PostgreSQL database, normalizing schema tables to reduce query latency by 35%." },
      { name: "Accomplishment_2", type: "REG_SZ", data: "Designed real-time matching query algorithms utilizing location caching." }
    ],
    canteen: [
      { name: "(Default)", type: "REG_SZ", data: "IntelliCanteen - Demand Forecasting" },
      { name: "Period", type: "REG_SZ", data: "2024 - 2025" },
      { name: "Role", type: "REG_SZ", data: "Machine Learning & Systems Engineer" },
      { name: "Frameworks", type: "REG_SZ", data: "Python, PyTorch, Flask, Docker, React" },
      { name: "Accomplishment_1", type: "REG_SZ", data: "Engineered temporal LSTM forecaster models with 92% forecasting accuracy." },
      { name: "Accomplishment_2", type: "REG_SZ", data: "Containerized deployment using Docker, serving predictions to canteen managers to yield a 20% waste reduction." }
    ],
    riseup: [
      { name: "(Default)", type: "REG_SZ", data: "Rise Up Fellowship - Djezzy & Algeria Venture" },
      { name: "Period", type: "REG_SZ", data: "2025 - Rise Up Cohort" },
      { name: "Role", type: "REG_SZ", data: "Engineering Scaling Fellow" },
      { name: "Focus_Area", type: "REG_SZ", data: "Technical roadmap architecture, microservices scaling, and resource constraints." },
      { name: "Achievements", type: "REG_SZ", data: "Collaborated on production architecture audits with industry mentors from regional telecom leaders." }
    ],
    ensia: [
      { name: "(Default)", type: "REG_SZ", data: "ENSIA - Ecole Nationale Superieure d'Intelligence Artificielle" },
      { name: "Degree", type: "REG_SZ", data: "State Engineer in AI (Cycle Superieur)" },
      { name: "Period", type: "REG_SZ", data: "2022 - Present (Graduating 2027)" },
      { name: "Key_Courses", type: "REG_SZ", data: "Deep Learning, Algorithms & Data Structures, Distributed Systems, Operating Systems, Operations Research" },
      { name: "Academic_Record", type: "REG_SZ", data: "BAC 2022 Mathematics (Mention Tres Bien). Highly ranked student in Algeria's premier AI university." }
    ]
  };

  function selectRegistry(key) {
    // Highlight node
    document.querySelectorAll('.tree-node-title').forEach(n => n.classList.remove('selected'));
    document.getElementById(`node-${key}`).classList.add('selected');
    
    // Update path
    const isEdu = key === 'ensia';
    const path = isEdu 
      ? `My Computer\\HKEY_LOCAL_MACHINE\\Software\\Education\\ENSIA_AI_Engineering`
      : `My Computer\\HKEY_LOCAL_MACHINE\\Software\\Experience\\${key.charAt(0).toUpperCase() + key.slice(1)}`;
    document.getElementById('regedit-path').textContent = path;

    // Load table rows
    const rowsContainer = document.getElementById('registry-rows');
    rowsContainer.innerHTML = '';
    
    const rows = registryDb[key];
    if (!rows) return;

    rows.forEach(item => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>
          <span style="margin-right:6px;" class="reg-icon">ab</span>
          <span>${item.name}</span>
        </td>
        <td style="color:#64748b;">${item.type}</td>
        <td style="font-family:'JetBrains Mono',monospace; font-size:10.5px;">${item.data}</td>
      `;
      rowsContainer.appendChild(tr);
    });
  }

  // Expand / collapse registry tree nodes
  function toggleTreeNode(nodeId) {
    const children = document.getElementById(`children-${nodeId}`);
    const arrow = document.getElementById(`arrow-${nodeId}`);
    if (children.classList.contains('visible')) {
      children.classList.remove('visible');
      arrow.classList.remove('expanded');
    } else {
      children.classList.add('visible');
      arrow.classList.add('expanded');
    }
  }

  // Load default registry entry
  selectRegistry('navigui');

  // ─── OUTLOOK EXPRESS MAIL COMPOSER ───
  function sendMail() {
    const from = document.getElementById('mail-from').value;
    const subject = document.getElementById('mail-subject').value;
    const body = document.getElementById('mail-body').value;

    if (!from || !subject || !body) {
      if(window.desktopAgent) { window.desktopAgent.speak('Please fill out all fields before sending.'); } else { alert('Please fill out all fields before sending.'); }
      return;
    }

    // Trigger Sending Animation
    const sendingWin = document.getElementById('sending-win');
    const statusText = document.getElementById('sending-status');
    sendingWin.style.display = 'block';

    const states = [
      "Establishing SMTP Connection...",
      "Authenticating Handshake...",
      "Resolving MX Record DNS...",
      "Routing Packets to Server...",
      "Mail Transmitted Successfully!"
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      statusText.textContent = states[currentStep];
      const bar = document.getElementById(`send-p${currentStep + 1}`);
      if(bar) bar.classList.add('filled');

      currentStep++;
      if (currentStep >= states.length) {
        clearInterval(interval);
        setTimeout(() => {
          sendingWin.style.display = 'none';
          // Reset progress blocks
          for(let i=1; i<=6; i++) {
            document.getElementById(`send-p${i}`).classList.remove('filled');
          }
          // Redirect
          const mailtoUrl = `mailto:malak.yasmine.mezigheche@ensia.edu.dz?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent("From: " + from + "\n\n" + body)}`;
          window.open(mailtoUrl, '_blank');
        }, 600);
      }
    }, 450);
  }

  function clearMail() {
    document.getElementById('mail-from').value = '';
    document.getElementById('mail-subject').value = '';
    document.getElementById('mail-body').value = '';
  }

  // ─── DESKTOP AND STACKED FOLDER NAVIGATION ───
  const folderData = {
    about: { name: "About Me", color: "var(--folder-pink)", colorDark: "var(--folder-pink-dark)" },
    skills: { name: "Technical Capabilities", color: "var(--folder-blue)", colorDark: "var(--folder-blue-dark)" },
    projects: { name: "Projects Archive", color: "var(--folder-purple)", colorDark: "var(--folder-purple-dark)" },
    experience: { name: "Experience Registry", color: "var(--folder-lavender)", colorDark: "var(--folder-lavender-dark)" },
    contact: { name: "Outlook Express", color: "var(--folder-mint)", colorDark: "var(--folder-mint-dark)" }
  };

  function renderFolder(folderId) {
    const binder = document.getElementById('folder-binder');
    const data = folderData[folderId];
    if (!data) return;

    // Update active theme colors
    binder.style.setProperty('--active-color', data.color);
    binder.style.setProperty('--active-color-dark', data.colorDark);

    // Update top tab label
    document.getElementById('folder-tab-top').textContent = data.name;

    // Toggle active sheets
    document.querySelectorAll('.folder-sheet').forEach(sheet => {
      sheet.classList.remove('active');
    });
    const activeSheet = document.getElementById(`sheet-${folderId}`);
    if (activeSheet) {
      activeSheet.classList.add('active');
      
      // Make reveal elements inside this sheet visible immediately
      activeSheet.querySelectorAll('.reveal').forEach(el => {
        el.classList.add('visible');
      });
      
      // Trigger special animations if needed
      if (folderId === 'skills') {
        triggerSkillBarsAnimation();
      }
    }

    // Render bottom tabs dynamically (Image 3 style)
    const bottomTabsContainer = document.getElementById('folder-bottom-tabs');
    bottomTabsContainer.innerHTML = '';
    
    // Inactive folder IDs
    const inactiveIds = Object.keys(folderData).filter(id => id !== folderId);
    inactiveIds.forEach(id => {
      const tab = document.createElement('div');
      tab.className = `folder-bottom-tab ${id}`;
      // In Image 3 style, we use shorthand labels
      let label = id;
      if (id === 'about') label = 'About';
      if (id === 'skills') label = 'Competences';
      if (id === 'projects') label = 'tech Projects';
      if (id === 'experience') label = 'Business';
      if (id === 'contact') label = 'Contact';

      tab.textContent = label;
      tab.onclick = () => renderFolder(id);
      bottomTabsContainer.appendChild(tab);
    });
  }

  window.openFolder = function(folderId) {
    // Enable body scrolling when folder is opened
    document.body.classList.add('scrollable');

    // Hide compressed pile
    const pile = document.getElementById('compressed-binder-pile');
    if (pile) {
      pile.style.opacity = '0';
      pile.style.pointerEvents = 'none';
      setTimeout(() => {
        pile.style.display = 'none';
      }, 300);
    }

    // Show binder
    const binder = document.getElementById('folder-binder');
    if (binder) {
      binder.style.display = 'flex';
      setTimeout(() => {
        binder.classList.add('open');
      }, 20);
    }

    // Render folder content
    renderFolder(folderId);

    // Smoothly scroll to binder section
    const sec = document.getElementById('folder-binder-section');
    if (sec) {
      sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // Update taskbar tab active states
    document.querySelectorAll('.taskbar-tab').forEach(tab => tab.classList.remove('active'));
    
    // Set appropriate taskbar tab active
    if (folderId === 'experience') {
      document.getElementById('tab-regedit').classList.add('active');
    } else if (folderId === 'contact') {
      document.getElementById('tab-outlook').classList.add('active');
    }
  };

  window.closeFolderBinder = function() {
    const binder = document.getElementById('folder-binder');
    if (binder) {
      binder.classList.remove('open');
      setTimeout(() => {
        binder.style.display = 'none';
        // Show compressed pile again
        const pile = document.getElementById('compressed-binder-pile');
        if (pile) {
          pile.style.display = 'block';
          setTimeout(() => {
            pile.style.opacity = '1';
            pile.style.pointerEvents = 'auto';
          }, 20);
        }
      }, 300);
    }

    // Smoothly scroll back up to the desktop
    const desktop = document.getElementById('desktop');
    if (desktop) {
      desktop.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // Disable scrolling after the smooth scroll finishes
    setTimeout(() => {
      document.body.classList.remove('scrollable');
    }, 800);

    // Deactivate taskbar highlights
    document.getElementById('tab-regedit').classList.remove('active');
    document.getElementById('tab-outlook').classList.remove('active');
  };

  window.minimizeFolderBinder = function() {
    closeFolderBinder();
  };

  window.openPaint = function() {
    const paint = document.getElementById('paint-win-wrapper');
    if (paint) paint.style.display = 'flex';
    document.querySelectorAll('.taskbar-tab').forEach(t => t.classList.remove('active'));
    document.getElementById('tab-paint').classList.add('active');
  };

  window.closePaint = function() {
    const paint = document.getElementById('paint-win-wrapper');
    if (paint) paint.style.display = 'none';
    document.getElementById('tab-paint').classList.remove('active');
  };

  window.openResources = function() {
    const res = document.getElementById('resources-win-wrapper');
    if (res) res.style.display = 'flex';
  };

  window.closeResources = function() {
    const res = document.getElementById('resources-win-wrapper');
    if (res) res.style.display = 'none';
  };

  // ─── SYSTEM WINDOW RESTORATION / MINIMIZATION ───
  function restoreWindow(windowId) {
    if (windowId === 'paint-win') {
      openPaint();
    } else if (windowId === 'experience') {
      openFolder('experience');
    } else if (windowId === 'contact') {
      openFolder('contact');
    }
  }

  function toggleStartMenu() {
    if(window.desktopAgent) { 
      window.desktopAgent.speak("System start menu triggered: Direct shortcut links are on the desktop as document folders or in the bottom right taskbar!"); 
      window.desktopAgent.play("Explain");
    } else { 
      alert("System start menu triggered: Direct shortcut links are on the desktop as document folders or in the bottom right taskbar!"); 
    }
  }

  // ─── ROVER SEARCH COMPANION RAG ENGINE ───
  
  const malakKnowledgeBase = [
    {
      id: "profile",
      category: "education",
      title: "About Malak Yasmine (Overview)",
      content: "Mezigheche Malak Yasmine is an AI Engineering Student at **ENSIA** (École Nationale Supérieure d'Intelligence Artificielle) in Algiers, Algeria. She specializes in machine learning pipelines, constraint satisfaction, and full-stack systems engineering. She is set to graduate in 2027.",
      keywords: ["profile", "who is", "about", "malak", "yasmine", "mezigheche", "graduate", "student", "algeria", "algiers"]
    },
    {
      id: "education",
      category: "education",
      title: "Education & Academics",
      content: "Malak is pursuing a State Engineer degree in AI (Cycle Supérieur) at **ENSIA** (2022 - 2027). She was highly ranked nationwide, scoring 'Mention Très Bien' in BAC 2022 Mathematics. Her key coursework includes Deep Learning, Distributed Systems, Operating Systems, Algorithms, Data Structures, and Operations Research.",
      keywords: ["education", "school", "university", "study", "studying", "ensia", "courses", "academic", "college", "degree", "bac", "class", "classroom"]
    },
    {
      id: "skills",
      category: "skills",
      title: "Technical Skills & Capabilities",
      content: "Malak's capabilities span:\n- **AI & ML**: Deep Learning (PyTorch), HuggingFace Transformers, RAG & NLP pipelines, and Explainable AI (SHAP).\n- **Software Engineering**: JavaScript, React, Flutter (cross-platform), HTML5, and CSS.\n- **Databases & DevOps**: PostgreSQL (query optimization), MongoDB (transaction isolation), Docker containerization, Nginx, and Git.",
      keywords: ["skills", "capabilities", "tech", "languages", "programming", "code", "databases", "frameworks", "tools", "python", "pytorch", "flutter", "react", "javascript", "sql", "postgresql", "mongodb", "docker", "git", "nlp", "rag"]
    },
    {
      id: "project_navigui",
      category: "projects",
      title: "Navigui Platform Project",
      content: "Lead Systems & Backend Developer (2025) for a student gig economy startup. Main contributions:\n- Architected PostgreSQL databases, normalizing schemas to reduce query latency by 35% during concurrency tests.\n- Designed real-time location-matching queries in Node.js/Express utilizing PostGIS coordinates.",
      keywords: ["navigui", "gig", "student", "startup", "postgres", "postgresql", "node", "express", "backend", "database", "systems", "lead", "spatial", "location", "job", "jobs"]
    },
    {
      id: "project_canteen",
      category: "projects",
      title: "IntelliCanteen Demand Forecaster Project",
      content: "ML & Backend Engineer (2024 - 2025). Main contributions:\n- Built a temporal LSTM model and gradient-boosted trees (XGBoost) in PyTorch to achieve 92% accurate volume forecasting.\n- Served models via Flask API containerized with Docker, yielding a 20% waste reduction for managers.",
      keywords: ["canteen", "intellicanteen", "forecast", "forecasting", "demand", "ml", "lstm", "pytorch", "waste", "api", "flask", "docker", "food"]
    },
    {
      id: "project_atidal",
      category: "projects",
      title: "Atidal Travel System Project",
      content: "Full-Stack Web Engineer (2024). Main contributions:\n- Built reservation system using React, Express, MongoDB, and TailwindCSS.\n- Reduced page load times by 40% using lazy loading and asset minimization.\n- Implemented MongoDB transaction isolation to prevent double-booking discrepancies.",
      keywords: ["atidal", "travel", "booking", "reservation", "travel agency", "react", "mongodb", "database", "lock", "double-booking"]
    },
    {
      id: "project_phishing",
      category: "projects",
      title: "Phishing Detector Chrome Extension Project",
      content: "ML & Browser Security Engineer (2024). Main contributions:\n- Built a Chrome extension utilizing a fine-tuned DistilBERT model to evaluate email header and link payload threats in real-time.\n- Integrated SHAP explainability matrices inside extension popups for non-technical users.",
      keywords: ["phishing", "security", "chrome", "extension", "email", "detector", "bert", "distilbert", "shap", "xai"]
    },
    {
      id: "project_qantra",
      category: "projects",
      title: "Qantra & Traffic Density Project",
      content: "AI Research & Data Engineer (2025). Main contributions:\n- Optimized FAISS vector chunk indexing for Qantra, a multilingual RAG system.\n- Built a traffic flow estimation engine using Graph Convolutional Networks (GCN) in PyTorch Geometric to simulate vehicle congestion.",
      keywords: ["qantra", "traffic", "density", "gnn", "graph", "gcn", "rag", "faiss", "search", "embeddings", "retrieval", "congestion"]
    },
    {
      id: "project_timetable",
      category: "projects",
      title: "ENSIA Timetabling CSP Scheduler Project",
      content: "Algorithm & Optimization Engineer (2024). Main contributions:\n- Modeled classroom allocations as a Constraint Satisfaction Problem (CSP).\n- Designed a scheduling engine in Python using backtracking search with Minimum Remaining Values (MRV) heuristics for 500+ students.",
      keywords: ["timetabling", "schedule", "scheduling", "scheduler", "timetable", "class", "classroom", "constraint", "csp", "mrv", "heuristic", "optimization"]
    },
    {
      id: "experience_riseup",
      category: "experience",
      title: "Rise Up Fellowship",
      content: "Participated as an Engineering Scaling Fellow in 2025 (partnered with Djezzy & Algeria Venture). Audited production systems architectures and studied microservices scaling, system resource constraints, and backend roadmaps.",
      keywords: ["rise up", "riseup", "fellowship", "djezzy", "venture", "algeria", "mentor", "microservices", "scaling", "scale", "audits"]
    },
    {
      id: "contact",
      category: "contact",
      title: "Contact Details",
      content: "Malak Yasmine Mezigheche can be reached at:\n- **Email**: [malak.yasmine.mezigheche@ensia.edu.dz](mailto:malak.yasmine.mezigheche@ensia.edu.dz)\n- **GitHub**: [github.com/malakyasmineiscoding](https://github.com/malakyasmineiscoding)\n- **LinkedIn**: [linkedin.com](https://linkedin.com)\n\nYou can also click the Outlook Express window on this page to send a direct message!",
      keywords: ["contact", "email", "mail", "github", "linkedin", "social", "message", "write", "hire", "address", "phone"]
    }
  ];

  const synonymGroups = {
    education: ["education", "school", "university", "study", "studying", "ensia", "learn", "degree", "academic", "courses", "grade", "bac", "class", "classroom", "timetabling", "scheduler"],
    skills: ["skills", "capabilities", "tech", "languages", "programming", "code", "databases", "frameworks", "tools", "python", "pytorch", "javascript", "react", "flutter", "html5", "css", "sql", "postgresql", "mongodb", "docker", "nginx", "git"],
    projects: ["projects", "built", "created", "developed", "portfolio", "work", "made", "implement", "navigui", "canteen", "intellicanteen", "atidal", "phishing", "qantra", "timetable", "scheduler", "codebase"],
    experience: ["experience", "job", "work", "history", "career", "fellowship", "startup", "company", "rise up", "riseup", "djezzy", "algeria venture", "venture", "leadership", "role"],
    contact: ["contact", "email", "mail", "github", "linkedin", "social", "message", "write", "hire", "address", "phone"]
  };

  let lastToggleTime = 0;
  function toggleSearchWindow() {
    const now = Date.now();
    if (now - lastToggleTime < 300) return;
    lastToggleTime = now;

    const win = document.getElementById('search-win');
    const tab = document.getElementById('tab-search');
    
    if (win.style.display === 'block') {
      win.style.display = 'none';
      tab.classList.remove('active');
      if (window.desktopAgent) {
        window.desktopAgent.stop();
      }
    } else {
      win.style.display = 'block';
      tab.classList.add('active');
      win.scrollIntoView({ behavior: 'smooth', block: 'center' });
      document.getElementById('search-query').focus();
      if(window.desktopAgent) {
        window.desktopAgent.stop();
        window.desktopAgent.play('LookLeft');
      }
    }
  }

  function clearSearchHistory() {
    const log = document.getElementById('search-chat-log');
    log.innerHTML = `
      <div class="chat-bubble system">
        History cleared. Ask Clippy any question about Malak's capabilities!
      </div>
    `;
    if(window.desktopAgent) {
      window.desktopAgent.stop();
      window.desktopAgent.play('Acknowledge');
    }
  }

  function showSearchTips() {
    const log = document.getElementById('search-chat-log');
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble rover';
    bubble.innerHTML = formatMarkdown(
      "**Clippy's Search Tips:**\n" +
      "- Ask questions like: *'What are her programming skills?'*, *'Where does she go to school?'*, or *'Tell me about the navigui platform.'*\n" +
      "- You can use keywords or ask complete sentences.\n" +
      "- Click on the quick-start buttons below for instant reports!"
    );
    log.appendChild(bubble);
    log.scrollTop = log.scrollHeight;
    if(window.desktopAgent) {
      window.desktopAgent.stop();
      window.desktopAgent.play('Explain');
      window.desktopAgent.delay(4000);
      window.desktopAgent.play('RestPose');
    }
  }

  function quickQuestion(text) {
    document.getElementById('search-query').value = text;
    performSearch();
  }

  function performSearch() {
    const queryInput = document.getElementById('search-query');
    const query = queryInput.value.trim();
    if (!query) return;

    // Clear input
    queryInput.value = '';

    const log = document.getElementById('search-chat-log');
    
    // Append User message
    const userBubble = document.createElement('div');
    userBubble.className = 'chat-bubble user';
    userBubble.textContent = query;
    log.appendChild(userBubble);
    log.scrollTop = log.scrollHeight;

    // Set Clippy to searching/thinking state
    const inputBtn = document.getElementById('search-btn');
    queryInput.disabled = true;
    inputBtn.disabled = true;

    // Add typing placeholder
    const thinkingBubble = document.createElement('div');
    thinkingBubble.className = 'chat-bubble system';
    thinkingBubble.id = 'rover-thinking';
    thinkingBubble.textContent = "Clippy is searching the registry...";
    log.appendChild(thinkingBubble);
    log.scrollTop = log.scrollHeight;

    if (window.desktopAgent) {
      window.desktopAgent.stop();
      window.desktopAgent.play('Searching');
    }

    setTimeout(() => {
      // Remove thinking placeholder
      const placeholder = document.getElementById('rover-thinking');
      if (placeholder) placeholder.remove();

      // Retrieve chunks and generate answer
      const retrieved = retrieveChunks(query);
      const answer = generateAnswer(query, retrieved);

      // Auto-navigate folder binder to matching category
      if (retrieved.length > 0) {
        const category = retrieved[0].category; // e.g. "education", "skills", "projects", "experience", "contact"
        let folderId = category;
        if (category === 'education') folderId = 'about'; // Education matches the About tab
        if (typeof window.openFolder === 'function') {
          window.openFolder(folderId);
        }
      }

      // Append Rover message
      const roverBubble = document.createElement('div');
      roverBubble.className = 'chat-bubble rover';
      roverBubble.innerHTML = formatMarkdown(answer);
      log.appendChild(roverBubble);
      log.scrollTop = log.scrollHeight;

      // Re-enable input
      queryInput.disabled = false;
      inputBtn.disabled = false;
      queryInput.focus();

      // Play matching animations
      if (window.desktopAgent) {
        window.desktopAgent.stop();
        if (retrieved.length > 0 || /\b(hello|hi|hey|thanks|thank you|who are you)\b/i.test(query)) {
          window.desktopAgent.speak("I retrieved some details for you! Check my search companion window.");
          window.desktopAgent.play('Explain');
          window.desktopAgent.delay(5000);
          window.desktopAgent.play('RestPose');
        } else {
          window.desktopAgent.speak("Hmm, I couldn't find a direct match. Ask me about her education, skills, or projects!");
          window.desktopAgent.play('Confused');
          window.desktopAgent.delay(5000);
          window.desktopAgent.play('RestPose');
        }
      }
    }, 1500);
  }

  function formatMarkdown(text) {
    let html = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" style="color: #1084d0; text-decoration: underline; font-weight: 500;">$1</a>');
    html = html.replace(/\n/g, '<br>');
    return html;
  }

  function retrieveChunks(query) {
    const tokens = query.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(t => t.length > 2);

    if (tokens.length === 0) return [];

    const matchedCategories = [];
    for (const [category, synonyms] of Object.entries(synonymGroups)) {
      if (tokens.some(t => synonyms.includes(t))) {
        matchedCategories.push(category);
      }
    }

    const scoredChunks = malakKnowledgeBase.map(chunk => {
      let score = 0;
      
      chunk.keywords.forEach(kw => {
        if (tokens.includes(kw.toLowerCase())) {
          score += 8;
        }
      });

      if (matchedCategories.includes(chunk.category)) {
        score += 4;
      }

      const titleLower = chunk.title.toLowerCase();
      tokens.forEach(t => {
        if (titleLower.includes(t)) {
          score += 3;
        }
      });

      const contentLower = chunk.content.toLowerCase();
      tokens.forEach(t => {
        if (contentLower.includes(t)) {
          score += 1;
        }
      });

      return { chunk, score };
    });

    const threshold = 1;
    const filtered = scoredChunks
      .filter(sc => sc.score >= threshold)
      .sort((a, b) => b.score - a.score);

    return filtered.slice(0, 2).map(sc => sc.chunk);
  }

  function generateAnswer(query, retrievedChunks) {
    const queryLower = query.toLowerCase();
    if (/\b(hello|hi|hey|greetings|howdy|yo)\b/.test(queryLower)) {
      return "Hello! I'm Clippy, Malak's desktop helper. I can answer questions about her education, skills, projects, and contact info. Ask me anything!";
    }
    if (/\b(thank you|thanks|thank|awesome|great|cool)\b/.test(queryLower)) {
      return "You're very welcome! Let me know if you need to know anything else about Malak. I'm always happy to search the registry!";
    }
    if (/\b(who are you|your name|what are you)\b/.test(queryLower)) {
      return "I'm Clippy! I'm a faithful office assistant. My job is to help visitors unpack Malak's portfolio and answer questions about her capabilities.";
    }

    if (retrievedChunks.length === 0) {
      return "Hmm, I couldn't find specific details about that in Malak's profile. \n\nTry asking about her education at **ENSIA**, her **skills** (like PyTorch, Python, or Flutter), or projects like **Navigui**, **IntelliCanteen**, **Qantra**, or **Atidal**! You can also check her **contact** details.";
    }

    let answer = "Here is what I retrieved from Malak's profile:\n\n";
    retrievedChunks.forEach((chunk, index) => {
      if (index > 0) answer += "\n\n";
      answer += `**${chunk.title}**\n${chunk.content}`;
    });
    
    return answer;
  }
