# 3D Avatar Builder

A customizable 3D Avatar Builder web application built with Three.js, React Three Fiber, Tailwind CSS, Zustand, and PocketBase.

This repository is dedicated to building the full-stack 3D character configurator covered in the Wawa Sensei course: [Build a 3D Avatar Builder with Threejs and React - Full Course](https://www.youtube.com/watch?v=yA4BpGqT3-s).

---

## Project Overview

The goal of this project is to build an interactive browser-based 3D character creator from scratch. Users can assemble a modular 3D avatar by mixing and matching assets fetched dynamically from a database, customize material colors, switch between camera views and animations, capture snapshots, and export the final character as an optimized `.glb` file ready for use in games or other 3D web experiences.

### Planned Core Features

- **Dynamic 3D Asset Composition:** Assemble modular character parts (head, hair, face, eyes, eyebrows, nose, top, bottom, shoes, hats, glasses, accessories) dynamically onto a shared rigged skeleton.
- **Database-Driven Asset Management:** Store and serve 3D models (`.glb`), preview thumbnails, categories, color palettes, and item metadata through PocketBase.
- **Material and Color Customization:** Customize skin tones, hair colors, and outfit materials using configurable color palettes.
- **Asset Compatibility and Constraints:** Manage removable items, locked slots, and overlapping clothing rules (for example, hiding hair under certain hats or handling full-body outfits).
- **Lighting, Shadows, and Staging:** Configure studio lighting, soft shadows, environment reflections, and interactive camera presets for different body regions.
- **Animations and Poses:** Play Mixamo-compatible skeletal animations (idle, dance, pose) directly on the assembled avatar.
- **Photo Booth / Snapshot Mode:** Switch to a photo mode with custom poses and capture PNG screenshots of the customized avatar.
- **GLB Model Export:** Combine and download the customized 3D avatar as a `.glb` file using Three.js `GLTFExporter`.

---

## Tech Stack and Tools

### Frontend and 3D Rendering

- **React:** Component-based library for building the user interface and managing the 3D scene graph declaratively.
- **Vite:** Fast frontend build tool and development server with Hot Module Replacement (HMR).
- **Three.js:** Core WebGL 3D engine responsible for meshes, materials, lighting, cameras, skeletal animations, and GLTF exporting.
- **React Three Fiber (`@react-three/fiber`):** React renderer for Three.js that allows building and updating 3D scenes with React components and hooks.
- **React Three Drei (`@react-three/drei`):** Collection of reusable helpers and abstractions for React Three Fiber (such as `OrbitControls`, `Environment`, `useGLTF`, `useAnimations`, `ContactShadows`, and camera controls).

### State Management and UI Styling

- **Zustand:** Lightweight state management library used to store the active avatar configuration, fetched categories/assets, selected colors, camera mode, active pose/animation, and export actions.
- **Tailwind CSS:** Utility-first CSS framework used to build the responsive configurator overlay, category tabs, asset grid, and color pickers.
- **PocketBase JS SDK (`pocketbase`):** Official JavaScript client for querying collections and generating file URLs from the PocketBase backend.

### Backend and Asset Storage

- **PocketBase (Dockerized on Render):** Lightweight, open-source backend (single binary with embedded SQLite database, real-time API, admin dashboard, and file storage) packaged in `pocketbase/Dockerfile` and hosted on Render. It manages four collections with public read access (`List/Search` and `View` unlocked) and admin-only writes:
  - `CustomizationGroups`: Asset categories (`name`, `position`, `starting_asset`, `color_palette`, `camera_placement`, `removable`) covering 13 slots (`Head`, `Hair`, `Face`, `Eyes`, `Eyebrows`, `Nose`, `Facial Hair`, `Glasses`, `Hat`, `Top`, `Bottom`, `Shoes`, `Accessories`).
  - `CustomizationAssets`: Individual `.glb` 3D assets (`name`, `thumbnail`, `url`, `group`, `locked_groups`) with single-group ownership and multi-group conflict/locking rules.
  - `CustomizationPalettes`: Configurable hex color palettes (`name`, `colors` JSON array) linked to specific asset groups.
  - `CameraPlacements`: Camera framing presets (`name`, `position` JSON array, `target` JSON array) per category.

### 3D Asset Pipeline

- **Blender:** Open-source 3D creation suite used to model, sculpt, UV-unwrap, weight-paint, rig, and export modular character parts in `.glb` format compatible with a shared armature.
- **Adobe Mixamo:** Online rigging and animation service used to source the base humanoid skeleton and animation clips (idle, walk, poses).
- **glTF-Transform (Optional):** CLI and library for compressing and optimizing `.glb` files (mesh optimization, texture compression, Draco/Meshopt) to keep web loading times fast.

### Development Environment

- **Node.js (v18+ recommended):** JavaScript runtime required for Vite, npm/pnpm, and build tooling.
- **Git:** Version control for tracking code changes and milestones.
- **Visual Studio Code:** Primary code editor.

---

## Prerequisites

Before starting development, ensure the following tools are installed on your machine:

1. **Node.js and npm (or pnpm):** Verify with `node -v` and `npm -v`.
2. **Git:** Verify with `git --version`.
3. **PocketBase:** Download the PocketBase executable for your operating system from [pocketbase.io](https://pocketbase.io/docs/).
4. **Blender (Optional, for creating custom 3D assets):** Download from [blender.org](https://www.blender.org/).
5. **Mixamo Account (Optional, for custom animations):** Access at [mixamo.com](https://www.mixamo.com/).

---

## Step-by-Step Build Workflow

Follow these phases as you build the project alongside the course:

### Phase 1: Project Initialization

1. Scaffold a new React application with Vite inside this repository:
   ```bash
   npm create vite@latest . -- --template react
   ```
2. Install the core frontend and 3D dependencies:
   ```bash
   npm install three @react-three/fiber @react-three/drei zustand pocketbase
   ```
3. Install and configure Tailwind CSS following the Vite setup guide.
4. Start the development server to verify the setup:
   ```bash
   npm run dev
   ```

### Phase 2: PocketBase Backend Setup (Docker + Render)

1. Deploy the PocketBase Docker service defined in `pocketbase/Dockerfile` on Render (Web Service, Root Directory: `pocketbase`, Runtime: `Docker`).
2. Complete the initial superuser setup using the installer URL from the Render deployment logs and open the Admin UI (`https://<your-service>.onrender.com/_/`).
3. Create the four database collections (`CustomizationPalettes`, `CameraPlacements`, `CustomizationGroups`, `CustomizationAssets`) with `snake_case` relation fields (`starting_asset`, `color_palette`, `camera_placement`, `locked_groups`) and unlock `List/Search` and `View` in API Rules for public frontend reads.
4. Populate `CustomizationGroups` with the 13 ordered avatar categories and upload modular `.glb` assets and thumbnails to `CustomizationAssets`.
5. Copy `.env.example` to `.env` and set `VITE_POCKETBASE_URL` to your deployed Render PocketBase URL.
6. Note for Render Free tier: the container filesystem is ephemeral across restarts/redeploys, so export backups via **Settings -> Backups** in PocketBase (or attach a persistent disk / S3-compatible storage such as Cloudflare R2 for production).

### Phase 3: State Management with Zustand

1. Create a Zustand store (e.g., `src/store.js`) to connect to PocketBase.
2. Fetch categories, assets, and color palettes on startup.
3. Implement actions to:
   - Select or remove an asset for a given category.
   - Change the active category.
   - Update material colors for customizable groups.
   - Randomize the avatar configuration.
   - Switch between customization mode and photo mode.

### Phase 4: 3D Scene and Modular Avatar Rendering

1. Set up the `<Canvas>` with shadows, tone mapping, lighting, environment map, and camera controls.
2. Load the base armature/skeleton `.glb` using `useGLTF`.
3. Create an `<Asset>` component that loads each selected `.glb` part and binds its `SkinnedMesh` geometry and materials to the shared root skeleton so every part moves together seamlessly.
4. Apply dynamic material colors (skin, hair, outfits) based on the Zustand store state.
5. Implement asset locking/hiding logic so incompatible parts do not clip through each other.

### Phase 5: User Interface and Camera Controls

1. Build the floating UI overlay with Tailwind CSS:
   - Category selector bar.
   - Asset thumbnail picker with active state and locked-item indicators.
   - Color palette selector for the active category.
   - Randomize, Download, and Photo Mode action buttons.
2. Implement smooth camera transitions (`CameraControls`) that zoom into the head, upper body, or full body depending on the selected category.

### Phase 6: Animations, Snapshots, and GLB Export

1. Load Mixamo-compatible animation clips and bind them with `useAnimations`.
2. Add pose selection controls for Photo Mode.
3. Implement PNG screenshot capture from the WebGL canvas (`preserveDrawingBuffer` or on-demand capture).
4. Implement `.glb` export using `GLTFExporter` from `three-stdlib` / `three/examples/jsm/exporters/GLTFExporter.js` so users can download their finished 3D avatar.

### Phase 7: Custom Blender Assets and Deployment

1. Model and weight-paint additional modular items in Blender against the base armature, then export as `.glb`.
2. Optimize `.glb` files for the web and upload them to PocketBase.
3. Build the production frontend bundle (`npm run build`) and deploy the frontend on Vercel (configuring `VITE_POCKETBASE_URL` in Vercel environment variables) connected to the PocketBase instance hosted on Render.

---

## Planned Project Structure

```text
r3-ultimate-character-configurator/
├── pocketbase/
│   └── Dockerfile          # Containerized PocketBase server for Render deployment
├── public/
│   └── models/             # Local base armature, animations, or fallback assets
├── src/
│   ├── components/
│   │   ├── Avatar.jsx      # Root rigged avatar and animation controller
│   │   ├── Asset.jsx       # Dynamic SkinnedMesh loader for modular parts
│   │   ├── CameraManager.jsx # Smooth camera presets per category/mode
│   │   ├── Experience.jsx  # Lighting, stage, shadows, and 3D scene setup
│   │   └── UI.jsx          # Tailwind CSS configurator interface
│   ├── store.js            # Zustand store and PocketBase integration
│   ├── App.jsx             # Main Canvas and UI layout
│   ├── main.jsx            # React entry point
│   └── index.css           # Tailwind CSS directives and global styles
├── .env.example            # Example environment variables (PocketBase URL)
├── .gitignore
├── package.json
└── README.md
```

---

## References

- **Course Video:** [Build a 3D Avatar Builder with Threejs and React - Full Course (Wawa Sensei)](https://www.youtube.com/watch?v=yA4BpGqT3-s)
- **Three.js Documentation:** https://threejs.org/docs/
- **React Three Fiber Documentation:** https://r3f.docs.pmnd.rs/
- **React Three Drei Documentation:** https://drei.docs.pmnd.rs/
- **Zustand Documentation:** https://zustand.docs.pmnd.rs/
- **Tailwind CSS Documentation:** https://tailwindcss.com/docs
- **PocketBase Documentation:** https://pocketbase.io/docs/
- **Blender Documentation:** https://docs.blender.org/
- **Adobe Mixamo:** https://www.mixamo.com/
