// 10 distinct concepts per technology. Each concept has seed questions.
// We'll expand these seeds into many scenario variants at runtime.
const questionsSeedPool = {
  html: {
    'Semantic HTML': [
      { id: 'h1_1', text: 'Scenario: You are building an article page with a sidebar and a footer. Which semantic structure is best for accessibility?', options: ['<main><article></article><aside></aside></main><footer></footer>', '<div><div></div><div></div></div><div></div>'], correct: '<main><article></article><aside></aside></main><footer></footer>', explanation: 'Semantic tags like main, article, and aside provide meaningful structure for screen readers.' },
      { id: 'h1_2', text: 'Why should you prefer <figure> and <figcaption> over standard divs for images with captions?', options: ['It explicitly associates the caption with the image contextually for assistive tech.', 'It automatically centers the image and caption.'], correct: 'It explicitly associates the caption with the image contextually for assistive tech.', explanation: 'Semantic grouping helps accessibility tools understand the relationship.' }
    ],
    'Forms & Validation': [
      { id: 'h2_1', text: 'Scenario: You need a form input that only accepts exact 5-digit zip codes. Which HTML attribute setup is optimal?', options: ['type="text" pattern="[0-9]{5}" required', 'type="number" min="10000" max="99999" required'], correct: 'type="text" pattern="[0-9]{5}" required', explanation: 'type="number" often strips leading zeros, so pattern matching on text is safer for zip codes.' },
      { id: 'h2_2', text: 'How do you prevent a form from submitting if a user enters an invalid email format without using JavaScript?', options: ['Use type="email" and the "required" attribute.', 'Add a custom novalidate attribute to the form.'], correct: 'Use type="email" and the "required" attribute.', explanation: 'The browser natively validates type="email" fields.' }
    ],
    'Accessibility (a11y)': [
      { id: 'h3_1', text: 'Scenario: You have a custom styled <div> acting as a button. What ARIA attributes are essential?', options: ['role="button" and tabindex="0"', 'aria-label="button" and disabled'], correct: 'role="button" and tabindex="0"', explanation: 'tabindex="0" makes it focusable, and role="button" tells screen readers how to treat it.' },
      { id: 'h3_2', text: 'When should you use the aria-hidden="true" attribute?', options: ['On purely decorative elements that screen readers should ignore.', 'On elements that are visually hidden using CSS display:none.'], correct: 'On purely decorative elements that screen readers should ignore.', explanation: 'display:none already hides from screen readers; aria-hidden is for visible but non-semantic decorative items.' }
    ],
    'SEO Optimization': [
      { id: 'h4_1', text: 'Which tag is crucial for preventing duplicate content issues in SEO?', options: ['<link rel="canonical">', '<meta name="robots" content="noindex">'], correct: '<link rel="canonical">', explanation: 'Canonical links tell search engines the preferred URL of a page.' },
      { id: 'h4_2', text: 'Scenario: You are building a blog. How should heading tags be structured for optimal SEO?', options: ['One H1 per page, followed by sequential H2s and H3s.', 'Multiple H1s per page to highlight all keywords.'], correct: 'One H1 per page, followed by sequential H2s and H3s.', explanation: 'A strict hierarchical heading structure is best for search engine parsing.' }
    ],
    'Multimedia': [
      { id: 'h5_1', text: 'Scenario: You want to load different image resolutions based on the user\'s screen size to save bandwidth. How?', options: ['Use the <picture> element with <source srcset="...">.', 'Use the <img> tag with multiple src attributes.'], correct: 'Use the <picture> element with <source srcset="...">.', explanation: 'The picture element is designed for responsive images and art direction.' },
      { id: 'h5_2', text: 'What is the purpose of the "preload" attribute on a <video> element?', options: ['Hints to the browser how much of the video to buffer on page load.', 'Forces the video to play immediately before rendering HTML.'], correct: 'Hints to the browser how much of the video to buffer on page load.', explanation: 'Preload manages bandwidth by hinting whether metadata, none, or auto should be loaded.' }
    ],
    'Document Metadata': [
      { id: 'h6_1', text: 'Scenario: You want your web app to look like a native app on iOS (standalone mode). Which meta tag is required?', options: ['<meta name="apple-mobile-web-app-capable" content="yes">', '<meta name="viewport" content="standalone">'], correct: '<meta name="apple-mobile-web-app-capable" content="yes">', explanation: 'This specific apple meta tag enables standalone mode for iOS home screen shortcuts.' },
      { id: 'h6_2', text: 'What is the primary function of the Open Graph (og:) meta tags?', options: ['To control how URLs are displayed when shared on social media.', 'To improve rendering speed on mobile devices.'], correct: 'To control how URLs are displayed when shared on social media.', explanation: 'Open Graph tags define the title, image, and description for rich link previews.' }
    ],
    'Iframes & Security': [
      { id: 'h7_1', text: 'Scenario: You are embedding a third-party widget via <iframe>. How do you restrict it from running scripts?', options: ['Use the sandbox="allow-same-origin" attribute.', 'Set seamless="true" on the iframe.'], correct: 'Use the sandbox="allow-same-origin" attribute.', explanation: 'The sandbox attribute applies severe restrictions to iframes, including blocking scripts unless explicitly allowed.' },
      { id: 'h7_2', text: 'What is the purpose of the loading="lazy" attribute on an iframe?', options: ['Defers loading the iframe until it reaches a calculated distance from the viewport.', 'Loads the iframe in a background thread.'], correct: 'Defers loading the iframe until it reaches a calculated distance from the viewport.', explanation: 'Lazy loading improves initial page load time by deferring offscreen iframes.' }
    ],
    'Web Components': [
      { id: 'h8_1', text: 'When building a Web Component, what does attaching a "Shadow DOM" achieve?', options: ['It encapsulates the component\'s CSS and DOM so it doesn\'t leak out or get affected by global styles.', 'It creates a dark mode overlay for the component automatically.'], correct: 'It encapsulates the component\'s CSS and DOM so it doesn\'t leak out or get affected by global styles.', explanation: 'Shadow DOM provides true scoping for custom elements.' },
      { id: 'h8_2', text: 'Which HTML element is used to define reusable markup templates that are not rendered until instantiated via JS?', options: ['<template>', '<component>'], correct: '<template>', explanation: 'The template tag holds client-side content that you don\'t want to be rendered on page load.' }
    ],
    'DOM Structure': [
      { id: 'h9_1', text: 'Scenario: You have a long scrolling page. How can you implement smooth scrolling to anchor links using pure HTML/CSS?', options: ['Set scroll-behavior: smooth; on the html element in CSS.', 'Use the <a href="#target" smooth="true"> attribute.'], correct: 'Set scroll-behavior: smooth; on the html element in CSS.', explanation: 'While executed via CSS, this dictates how the browser handles anchor navigation within the DOM.' },
      { id: 'h9_2', text: 'What happens if you place block-level elements inside an inline element like <span>?', options: ['It violates HTML syntax rules and can cause unpredictable rendering and DOM tree parsing.', 'The block elements automatically convert to inline elements.'], correct: 'It violates HTML syntax rules and can cause unpredictable rendering and DOM tree parsing.', explanation: 'Inline elements should only contain data or other inline elements.' }
    ],
    'Advanced Attributes': [
      { id: 'h10_1', text: 'Scenario: You want to bind custom data directly to an HTML element to read later via JavaScript. What is the standard approach?', options: ['Use data-* attributes.', 'Use custom attributes like mydata="value".'], correct: 'Use data-* attributes.', explanation: 'data-* attributes are valid HTML5 and easily accessible via the dataset API in JS.' },
      { id: 'h10_2', text: 'What does the "defer" attribute do when added to a <script> tag?', options: ['Executes the script after the HTML document has been fully parsed.', 'Executes the script immediately, blocking HTML parsing.'], correct: 'Executes the script after the HTML document has been fully parsed.', explanation: 'Defer ensures scripts don\'t block the DOM construction.' }
    ]
  },
  react: {
    'State Management': [
      { id: 'r1_1', text: 'Scenario: You have a complex state object in a functional component. You update a deeply nested property but the UI doesn\'t re-render. Why?', options: ['You mutated the state directly instead of returning a new object reference.', 'React batches deep state updates automatically.'], correct: 'You mutated the state directly instead of returning a new object reference.', explanation: 'React relies on reference equality (shallow comparison) to trigger re-renders.' },
      { id: 'r1_2', text: 'When should you use useReducer over useState?', options: ['When state logic is complex, involves multiple sub-values, or when the next state depends on the previous one.', 'Whenever you are fetching data from an API.'], correct: 'When state logic is complex, involves multiple sub-values, or when the next state depends on the previous one.', explanation: 'useReducer is preferable for complex state transitions.' }
    ],
    'Effect Hook': [
      { id: 'r2_1', text: 'Scenario: Your useEffect makes an API call. If the component unmounts before the request finishes, React throws a memory leak warning. How do you fix this?', options: ['Return a cleanup function in useEffect that aborts the fetch or sets a mounted flag to false.', 'Set the dependency array to [null].'], correct: 'Return a cleanup function in useEffect that aborts the fetch or sets a mounted flag to false.', explanation: 'Cleanup functions run on unmount, allowing you to cancel subscriptions or async tasks.' },
      { id: 'r2_2', text: 'What happens if you omit the dependency array in useEffect?', options: ['The effect runs after every single render of the component.', 'The effect only runs once on mount.'], correct: 'The effect runs after every single render of the component.', explanation: 'Omitting the array tells React to run it on every update, which can cause infinite loops if state is updated inside.' }
    ],
    'Component Lifecycle': [
      { id: 'r3_1', text: 'In functional components, how do you simulate the `componentDidMount` lifecycle method?', options: ['useEffect(() => { ... }, [])', 'useEffect(() => { ... })'], correct: 'useEffect(() => { ... }, [])', explanation: 'An empty dependency array ensures the effect only runs once after the initial render.' },
      { id: 'r3_2', text: 'Scenario: A parent component re-renders frequently, causing heavy child components to re-render needlessly. How do you prevent this?', options: ['Wrap the child components in React.memo().', 'Use the useMemo hook inside the parent component.'], correct: 'Wrap the child components in React.memo().', explanation: 'React.memo creates a memoized component that only re-renders if its props change.' }
    ],
    'Context API': [
      { id: 'r4_1', text: 'Scenario: You use Context to provide a theme object. Every time the theme changes, ALL consuming components re-render. How do you optimize this?', options: ['Split context into multiple contexts or memoize the Context Provider value.', 'You cannot optimize this; Context forces global re-renders.'], correct: 'Split context into multiple contexts or memoize the Context Provider value.', explanation: 'If the value prop changes reference, all consumers re-render. Memoizing the value prevents this.' },
      { id: 'r4_2', text: 'What is the primary drawback of using Context API for high-frequency state updates (like mouse tracking)?', options: ['It causes poor performance because it triggers renders on all consumers on every update.', 'It has a 5MB size limit.'], correct: 'It causes poor performance because it triggers renders on all consumers on every update.', explanation: 'Context is not designed for flux-like high-frequency state changes.' }
    ],
    'Performance Optimization': [
      { id: 'r5_1', text: 'Scenario: You are passing a callback function as a prop to a child component. The child re-renders every time the parent renders, even with React.memo. Why?', options: ['The callback function is recreated on every render, breaking the memoization.', 'React.memo does not work with functions.'], correct: 'The callback function is recreated on every render, breaking the memoization.', explanation: 'Functions are referentially different on each render. useCallback fixes this.' },
      { id: 'r5_2', text: 'When should you use the useMemo hook?', options: ['To cache the result of an expensive calculation between renders.', 'To prevent a component from re-rendering.'], correct: 'To cache the result of an expensive calculation between renders.', explanation: 'useMemo memoizes values, preventing expensive recalculations unless dependencies change.' }
    ],
    'Custom Hooks': [
      { id: 'r6_1', text: 'What is the most important rule when creating a custom hook in React?', options: ['Its name must start with "use" and it must call at least one other React hook inside it.', 'It must return an array.'], correct: 'Its name must start with "use" and it must call at least one other React hook inside it.', explanation: 'The "use" prefix allows React linter to enforce rules of hooks inside the custom hook.' },
      { id: 'r6_2', text: 'Scenario: You want to extract API fetching logic into a custom hook. How should you handle loading and error states?', options: ['Return them as part of an object/array from the hook: { data, loading, error }.', 'Store them in Redux and let components access them directly.'], correct: 'Return them as part of an object/array from the hook: { data, loading, error }.', explanation: 'Custom hooks encapsulate logic and should return all necessary state variables to the consuming component.' }
    ],
    'Routing (React Router)': [
      { id: 'r7_1', text: 'Scenario: You need to programmatically navigate a user to a dashboard after login using React Router v6. How do you do it?', options: ['Use the useNavigate hook.', 'Use the useHistory hook.'], correct: 'Use the useNavigate hook.', explanation: 'React Router v6 replaced useHistory with useNavigate.' },
      { id: 'r7_2', text: 'What is the purpose of the <Outlet /> component in React Router?', options: ['It renders child route elements within a parent layout component.', 'It creates an external link to a different domain.'], correct: 'It renders child route elements within a parent layout component.', explanation: 'Outlet acts as a placeholder for nested routes in layout components.' }
    ],
    'Error Boundaries': [
      { id: 'r8_1', text: 'Scenario: A third-party widget in your React app crashes, bringing down the whole page. How do you isolate this failure?', options: ['Wrap the widget in an Error Boundary component.', 'Use a try/catch block inside the functional component body.'], correct: 'Wrap the widget in an Error Boundary component.', explanation: 'Error Boundaries catch JavaScript errors anywhere in their child component tree.' },
      { id: 'r8_2', text: 'Which lifecycle method is REQUIRED to implement an Error Boundary in React?', options: ['static getDerivedStateFromError() or componentDidCatch()', 'componentWillUnmount()'], correct: 'static getDerivedStateFromError() or componentDidCatch()', explanation: 'Only class components can currently act as Error Boundaries, using these methods.' }
    ],
    'Refs & DOM Manipulation': [
      { id: 'r9_1', text: 'Scenario: You need to focus an input field programmatically when a modal opens. How do you achieve this in React?', options: ['Create a ref using useRef(), attach it to the input, and call ref.current.focus().', 'Use document.getElementById() and call focus().'], correct: 'Create a ref using useRef(), attach it to the input, and call ref.current.focus().', explanation: 'Refs provide a way to access DOM nodes directly in React.' },
      { id: 'r9_2', text: 'Besides DOM elements, what is another primary use case for useRef?', options: ['Storing mutable values that persist across renders without triggering a re-render.', 'Storing global application state.'], correct: 'Storing mutable values that persist across renders without triggering a re-render.', explanation: 'Mutating the .current property of a ref doesn\'t cause a re-render, making it perfect for instance variables.' }
    ],
    'Testing React': [
      { id: 'r10_1', text: 'Scenario: You are writing a test for a component that fetches data on mount. How should you handle the API call in React Testing Library?', options: ['Mock the fetch API or use a tool like MSW (Mock Service Worker) to intercept requests.', 'Make the actual network request to the production API.'], correct: 'Mock the fetch API or use a tool like MSW (Mock Service Worker) to intercept requests.', explanation: 'Tests should be deterministic and not rely on live external services.' },
      { id: 'r10_2', text: 'In React Testing Library, why is getByRole preferred over getByTestId?', options: ['It tests the application in the way a user (and assistive tech) experiences it.', 'It executes faster in the test environment.'], correct: 'It tests the application in the way a user (and assistive tech) experiences it.', explanation: 'Role-based queries encourage writing accessible components.' }
    ]
  },
  nodejs: {
    'Event Loop': [
      { id: 'n1_1', text: 'Scenario: You have a CPU-intensive task like image processing in Node.js. It blocks incoming requests. How do you handle it?', options: ['Offload it to a Worker Thread.', 'Wrap the task in a setTimeout.'], correct: 'Offload it to a Worker Thread.', explanation: 'Worker threads are meant for CPU-intensive tasks to avoid blocking the main event loop.' },
      { id: 'n1_2', text: 'In the Node.js Event Loop, which phase executes setTimeout and setInterval callbacks?', options: ['Timers phase', 'Poll phase'], correct: 'Timers phase', explanation: 'The event loop starts with the timers phase, executing scheduled timeouts.' }
    ],
    'Streams': [
      { id: 'n2_1', text: 'Scenario: You need to read a 5GB log file and send it over HTTP. Using fs.readFile crashes the server with Out Of Memory. What is the fix?', options: ['Use fs.createReadStream and pipe it to the HTTP response.', 'Increase the V8 memory limit using --max-old-space-size.'], correct: 'Use fs.createReadStream and pipe it to the HTTP response.', explanation: 'Streams process data in chunks, using minimal memory regardless of file size.' },
      { id: 'n2_2', text: 'What type of stream is process.stdout?', options: ['Writable Stream', 'Duplex Stream'], correct: 'Writable Stream', explanation: 'Standard output is a writable stream.' }
    ],
    'Buffers': [
      { id: 'n3_1', text: 'What is a Buffer in Node.js primarily used for?', options: ['Handling raw binary data outside the V8 heap.', 'Caching database queries.'], correct: 'Handling raw binary data outside the V8 heap.', explanation: 'Buffers deal with binary data streams directly in memory.' },
      { id: 'n3_2', text: 'Scenario: You receive a base64 encoded string from an API and need to save it as a binary image file. How?', options: ['Buffer.from(string, "base64")', 'JSON.parse(string)'], correct: 'Buffer.from(string, "base64")', explanation: 'Buffer.from converts encoded strings back into raw binary buffers.' }
    ],
    'Asynchronous Programming': [
      { id: 'n4_1', text: 'Scenario: You need to make 3 independent database queries. How do you minimize total execution time?', options: ['Use Promise.all() to execute them concurrently.', 'Use async/await sequentially.'], correct: 'Use Promise.all() to execute them concurrently.', explanation: 'Promise.all runs independent promises in parallel, taking only as long as the slowest one.' },
      { id: 'n4_2', text: 'What is the main difference between process.nextTick() and setImmediate()?', options: ['process.nextTick fires immediately on the current phase, setImmediate fires in the check phase of the next iteration.', 'There is no difference.'], correct: 'process.nextTick fires immediately on the current phase, setImmediate fires in the check phase of the next iteration.', explanation: 'nextTick executes before the event loop continues, which can starve I/O if overused.' }
    ],
    'Error Handling': [
      { id: 'n5_1', text: 'Scenario: An unhandled promise rejection occurs in your Node 16+ app. What happens by default?', options: ['The Node process terminates with a non-zero exit code.', 'A warning is printed but the process continues.'], correct: 'The Node process terminates with a non-zero exit code.', explanation: 'Modern Node.js versions crash on unhandled promise rejections to avoid corrupted state.' },
      { id: 'n5_2', text: 'How should you catch asynchronous errors inside an Express route handler?', options: ['Wrap the logic in a try/catch block and pass the error to next().', 'Use process.on("uncaughtException").'], correct: 'Wrap the logic in a try/catch block and pass the error to next().', explanation: 'Express requires you to pass async errors to the next() middleware to hit the error handler.' }
    ],
    'Modules (CommonJS vs ESM)': [
      { id: 'n6_1', text: 'Scenario: You want to use the modern "import" syntax natively in Node.js. What must you configure?', options: ['Set "type": "module" in package.json.', 'Install babel-node.'], correct: 'Set "type": "module" in package.json.', explanation: 'Node.js natively supports ESM if type is set to module or files use the .mjs extension.' },
      { id: 'n6_2', text: 'In CommonJS, what does `module.exports` do?', options: ['It defines the object that is actually returned as the result of a require call.', 'It creates a global variable accessible in all files.'], correct: 'It defines the object that is actually returned as the result of a require call.', explanation: 'module.exports is the mechanism for exposing APIs from a module.' }
    ],
    'Security': [
      { id: 'n7_1', text: 'Scenario: You are hashing user passwords before storing them. Which built-in Node module provides secure cryptographic functions?', options: ['crypto (specifically scrypt or pbkdf2)', 'bcrypt'], correct: 'crypto (specifically scrypt or pbkdf2)', explanation: 'While bcrypt is popular, crypto is the built-in module for cryptographic hashing.' },
      { id: 'n7_2', text: 'How can you prevent a malicious user from causing a DoS attack by sending extremely large JSON payloads?', options: ['Limit the body size in the body-parser middleware.', 'Use a firewall to block all POST requests.'], correct: 'Limit the body size in the body-parser middleware.', explanation: 'Setting a strict limit (e.g., limit: "1mb") in express.json() prevents memory exhaustion attacks.' }
    ],
    'Child Processes': [
      { id: 'n8_1', text: 'Scenario: You need to execute a shell script from Node.js and capture its output. Which function is best if the output is small?', options: ['child_process.exec()', 'child_process.spawn()'], correct: 'child_process.exec()', explanation: 'exec buffers the output completely before returning, suitable for small outputs.' },
      { id: 'n8_2', text: 'When should you use spawn() over exec()?', options: ['When dealing with large amounts of data, as spawn streams the I/O.', 'When you need to execute Windows batch files.'], correct: 'When dealing with large amounts of data, as spawn streams the I/O.', explanation: 'spawn provides streams for stdout and stderr, preventing buffer overflows.' }
    ],
    'Memory Management': [
      { id: 'n9_1', text: 'Scenario: Your Node app is experiencing a memory leak. How can you diagnose what is holding the memory?', options: ['Generate and analyze a Heap Snapshot using Chrome DevTools or the inspector.', 'Log process.memoryUsage() every second.'], correct: 'Generate and analyze a Heap Snapshot using Chrome DevTools or the inspector.', explanation: 'Heap snapshots show exactly which objects are retaining memory.' },
      { id: 'n9_2', text: 'What primarily triggers garbage collection in V8?', options: ['Memory allocation reaching certain thresholds in the young or old generation spaces.', 'Calling process.gc() manually.'], correct: 'Memory allocation reaching certain thresholds in the young or old generation spaces.', explanation: 'V8 manages GC automatically based on memory pressure in generational spaces.' }
    ],
    'Networking': [
      { id: 'n10_1', text: 'Scenario: You need to build a real-time chat application. Which Node.js core module or protocol approach is best suited?', options: ['WebSockets (ws module)', 'HTTP/1.1 Polling'], correct: 'WebSockets (ws module)', explanation: 'WebSockets provide a persistent, full-duplex connection ideal for real-time.' },
      { id: 'n10_2', text: 'What is the purpose of the "cluster" module in Node.js?', options: ['To spawn multiple worker processes to utilize multi-core systems.', 'To connect multiple Node instances over a network.'], correct: 'To spawn multiple worker processes to utilize multi-core systems.', explanation: 'Cluster allows a single port to be shared across multiple Node.js processes.' }
    ]
  },
  express: {
    'Middleware Basics': [
      { id: 'e1_1', text: 'What is the main purpose of Express middleware?', options: ['To process requests and responses as they flow through the app.', 'To define database schemas for the app.'], correct: 'To process requests and responses as they flow through the app.', explanation: 'Middleware runs before the request reaches the final route handler and can modify requests or responses.' },
      { id: 'e1_2', text: 'How do you apply middleware to all routes in an Express app?', options: ['app.use(middleware)', 'router.route(middleware)'], correct: 'app.use(middleware)', explanation: 'app.use applies middleware across the application or a route prefix.' }
    ],
    'Routing': [
      { id: 'e2_1', text: 'Which method is used to define a GET route in Express?', options: ['app.get(path, handler)', 'app.query(path, handler)'], correct: 'app.get(path, handler)', explanation: 'Express uses app.get for GET routes and app.post for POST routes.' },
      { id: 'e2_2', text: 'What does req.params contain?', options: ['Route parameters defined in the URL path.', 'Query string values from the URL.'], correct: 'Route parameters defined in the URL path.', explanation: 'req.params holds values from path parameters like /user/:id.' }
    ],
    'Request Body Parsing': [
      { id: 'e3_1', text: 'What middleware is commonly used to parse JSON request bodies in Express?', options: ['express.json()', 'express.parseJson()'], correct: 'express.json()', explanation: 'express.json() is the built-in parser for JSON payloads.' },
      { id: 'e3_2', text: 'Which header must clients send for JSON body parsing to work properly?', options: ['Content-Type: application/json', 'Accept: text/html'], correct: 'Content-Type: application/json', explanation: 'The JSON parser checks this header to determine content type.' }
    ],
    'Error Handling': [
      { id: 'e4_1', text: 'How do you define an error handler in Express?', options: ['With four parameters: (err, req, res, next)', 'With three parameters: (req, res, next)'], correct: 'With four parameters: (err, req, res, next)', explanation: 'Express recognizes an error middleware by its four arguments.' },
      { id: 'e4_2', text: 'What should you call inside an Express middleware to pass control after an error?', options: ['next(err)', 'res.next()'], correct: 'next(err)', explanation: 'Calling next with an error object forwards control to the error-handling middleware.' }
    ],
    'Static Files': [
      { id: 'e5_1', text: 'How do you serve static assets from a folder named public in Express?', options: ['app.use(express.static("public"))', 'app.get("/static", express.static("public"))'], correct: 'app.use(express.static("public"))', explanation: 'express.static() exposes a directory of static files.' },
      { id: 'e5_2', text: 'Which middleware handles serving CSS, JavaScript, and image files?', options: ['express.static()', 'express.files()'], correct: 'express.static()', explanation: 'express.static serves static assets directly from a directory.' }
    ],
    'Template Engines': [
      { id: 'e6_1', text: 'Which Express setting configures the view engine?', options: ['app.set("view engine", "pug")', 'app.engine("view", "pug")'], correct: 'app.set("view engine", "pug")', explanation: 'The view engine setting tells Express which templating engine to use.' },
      { id: 'e6_2', text: 'What is res.render used for in Express?', options: ['To render a template and send HTML to the client.', 'To redirect the client to another route.'], correct: 'To render a template and send HTML to the client.', explanation: 'res.render compiles a template and sends the resulting HTML response.' }
    ],
    'Routing Parameters': [
      { id: 'e7_1', text: 'How do you define an optional route parameter in Express?', options: ['/user/:id?', '/user/:?id'], correct: '/user/:id?', explanation: 'A question mark after the parameter makes it optional.' },
      { id: 'e7_2', text: 'What data does req.query contain?', options: ['URL query string parameters.', 'Route parameters defined in the path.'], correct: 'URL query string parameters.', explanation: 'req.query parses values after the ? in the URL.' }
    ],
    'Security': [
      { id: 'e8_1', text: 'Which middleware helps prevent common security vulnerabilities in Express?', options: ['helmet()', 'cors()'], correct: 'helmet()', explanation: 'Helmet sets secure HTTP headers for Express apps.' },
      { id: 'e8_2', text: 'What does the cors() middleware enable?', options: ['Cross-origin resource sharing for allowed domains.', 'Automatic request body parsing.'], correct: 'Cross-origin resource sharing for allowed domains.', explanation: 'CORS controls which external origins can access your API.' }
    ],
    'Routing Order': [
      { id: 'e9_1', text: 'Why does the order of route definitions matter in Express?', options: ['Because Express matches requests in the order routes are defined.', 'Because route names are sorted alphabetically.'], correct: 'Because Express matches requests in the order routes are defined.', explanation: 'Earlier routes can capture requests before later ones are evaluated.' },
      { id: 'e9_2', text: 'What happens if you define app.use middleware after your routes?', options: ['The middleware may not run for earlier routes.', 'The middleware runs before every route regardless of order.'], correct: 'The middleware may not run for earlier routes.', explanation: 'Order determines whether middleware is applied before or after route handlers.' }
    ],
    'Async Route Handlers': [
      { id: 'e10_1', text: 'How should you handle asynchronous errors inside an Express route?', options: ['Use try/catch and pass errors to next(err).', 'Ignore the error and let the promise fail silently.'], correct: 'Use try/catch and pass errors to next(err).', explanation: 'Errors in async handlers must be forwarded to Express error middleware.' },
      { id: 'e10_2', text: 'Which helper is often used to avoid repeating try/catch in Express async routes?', options: ['A wrapper that catches promise rejections and calls next(err).', 'A middleware that ignores async errors.'], correct: 'A wrapper that catches promise rejections and calls next(err).', explanation: 'A reusable async wrapper helps keep route handlers clean while handling errors.' }
    ]
  },
  css: {
    'Selectors & Specificity': [
      { id: 'c1_1', text: 'Scenario: A button has a class `.btn` (color: blue) and an ID `#submit` (color: red). A user adds an inline style `color: green`. What color is the button?', options: ['Green, because inline styles have the highest specificity.', 'Red, because IDs override inline styles.'], correct: 'Green, because inline styles have the highest specificity.', explanation: 'Inline styles win over IDs, classes, and tags.' },
      { id: 'c1_2', text: 'Which selector targets every <a> element that is an immediate child of a <div>?', options: ['div > a', 'div a'], correct: 'div > a', explanation: 'The > combinator selects direct children only.' }
    ],
    'Flexbox': [
      { id: 'c2_1', text: 'Scenario: You want three flex items to share the available container space equally. Which CSS property achieves this?', options: ['flex: 1;', 'justify-content: space-between;'], correct: 'flex: 1;', explanation: 'flex: 1 tells the items to grow and shrink equally.' },
      { id: 'c2_2', text: 'In a column-direction flex container, which property centers items horizontally?', options: ['align-items: center;', 'justify-content: center;'], correct: 'align-items: center;', explanation: 'When flex-direction is column, the cross axis is horizontal.' }
    ],
    'CSS Grid': [
      { id: 'c3_1', text: 'Scenario: You need a responsive grid that automatically wraps columns without media queries. Which syntax is best?', options: ['grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));', 'grid-template-columns: 1fr 1fr 1fr;'], correct: 'grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));', explanation: 'auto-fit combined with minmax creates inherently responsive grids.' },
      { id: 'c3_2', text: 'What is the purpose of the grid-area property?', options: ['It allows you to assign a name to an item and place it using grid-template-areas.', 'It defines the total square footage of the grid.'], correct: 'It allows you to assign a name to an item and place it using grid-template-areas.', explanation: 'grid-area links an element to a named area in the parent grid layout.' }
    ],
    'Box Model': [
      { id: 'c4_1', text: 'If an element has width: 100px, padding: 10px, and border: 5px, what is its total visible width if box-sizing is content-box?', options: ['130px', '100px'], correct: '130px', explanation: '100 (content) + 20 (padding) + 10 (border) = 130px.' },
      { id: 'c4_2', text: 'Scenario: You set box-sizing: border-box on an element. How does padding affect its width?', options: ['Padding shrinks the inner content area but the total width remains exactly what you set.', 'Padding expands the total width beyond what you set.'], correct: 'Padding shrinks the inner content area but the total width remains exactly what you set.', explanation: 'border-box includes padding and border in the element\'s defined width.' }
    ],
    'Positioning': [
      { id: 'c5_1', text: 'Scenario: A child div is set to position: absolute. Relative to what will it position itself?', options: ['The nearest ancestor with a position other than static.', 'The viewport.'], correct: 'The nearest ancestor with a position other than static.', explanation: 'Absolute positioning looks up the DOM tree for a positioned ancestor.' },
      { id: 'c5_2', text: 'What does position: sticky do?', options: ['It behaves as relative until it crosses a specified threshold, then becomes fixed.', 'It sticks the element permanently to the bottom of the page.'], correct: 'It behaves as relative until it crosses a specified threshold, then becomes fixed.', explanation: 'Sticky is a hybrid of relative and fixed positioning.' }
    ],
    'Animations & Transitions': [
      { id: 'c6_1', text: 'Scenario: You want a button to slowly change color when hovered. What is the most performant approach?', options: ['Use the transition property on the color attribute.', 'Use JavaScript setInterval to change the color value over time.'], correct: 'Use the transition property on the color attribute.', explanation: 'CSS transitions are hardware accelerated and much more performant than JS timers.' },
      { id: 'c6_2', text: 'Which CSS rule defines the actual keyframes for a complex animation?', options: ['@keyframes', '@animation'], correct: '@keyframes', explanation: '@keyframes defines the states an animation passes through.' }
    ],
    'Responsive Design': [
      { id: 'c7_1', text: 'What does the rem unit measure relative to?', options: ['The font-size of the root <html> element.', 'The font-size of the immediate parent element.'], correct: 'The font-size of the root <html> element.', explanation: 'rem stands for root em, providing a consistent measurement scale across the whole document.' },
      { id: 'c7_2', text: 'Scenario: You want styles to apply only to screens smaller than 768px. Which media query is correct?', options: ['@media (max-width: 767px)', '@media (min-width: 768px)'], correct: '@media (max-width: 767px)', explanation: 'max-width targets viewports up to the specified maximum.' }
    ],
    'Variables & Custom Properties': [
      { id: 'c8_1', text: 'How do you declare a CSS variable in the root scope?', options: [':root { --main-color: blue; }', 'root { $main-color: blue; }'], correct: ':root { --main-color: blue; }', explanation: 'CSS custom properties start with -- and are typically scoped to :root for global access.' },
      { id: 'c8_2', text: 'Scenario: You want to use a CSS variable but provide a fallback if it\'s not defined. How?', options: ['color: var(--main-color, black);', 'color: --main-color || black;'], correct: 'color: var(--main-color, black);', explanation: 'The var() function accepts a second parameter as a fallback value.' }
    ],
    'Typography': [
      { id: 'c9_1', text: 'Which property prevents text from wrapping to the next line?', options: ['white-space: nowrap;', 'word-wrap: none;'], correct: 'white-space: nowrap;', explanation: 'white-space: nowrap forces text to stay on a single line.' },
      { id: 'c9_2', text: 'Scenario: You want to apply an ellipsis (...) to overflowing text. What properties are required?', options: ['white-space: nowrap; overflow: hidden; text-overflow: ellipsis;', 'text-overflow: dots;'], correct: 'white-space: nowrap; overflow: hidden; text-overflow: ellipsis;', explanation: 'These three properties must be used together to truncate text with an ellipsis.' }
    ],
    'Architecture (BEM/OOCSS)': [
      { id: 'c10_1', text: 'In BEM methodology, what does the class `button--large` represent?', options: ['A Modifier of the button Block.', 'An Element inside the button Block.'], correct: 'A Modifier of the button Block.', explanation: 'The double dash (--) indicates a modifier that changes the appearance or state of a block.' },
      { id: 'c10_2', text: 'Scenario: You are designing a large application. Why is utility-first CSS (like Tailwind) or BEM preferred over deep nesting?', options: ['Deep nesting creates specificity wars and bloated file sizes.', 'Deep nesting is not supported in modern browsers.'], correct: 'Deep nesting creates specificity wars and bloated file sizes.', explanation: 'Keeping specificity low and classes flat makes CSS more maintainable.' }
    ]
  },
  javascript: {
    'Closures': [
      { id: 'j1_1', text: 'Scenario: You create a function inside another function. The inner function accesses a variable from the outer function, even after the outer function has returned. What is this called?', options: ['A Closure', 'Hoisting'], correct: 'A Closure', explanation: 'Closures allow inner functions to "remember" the environment in which they were created.' },
      { id: 'j1_2', text: 'What is a common practical use case for closures?', options: ['Data privacy (simulating private variables).', 'Speeding up DOM rendering.'], correct: 'Data privacy (simulating private variables).', explanation: 'Closures encapsulate state that cannot be accessed from the outside.' }
    ],
    'Promises & Async/Await': [
      { id: 'j2_1', text: 'Scenario: You have multiple independent API calls. How do you await them in parallel?', options: ['await Promise.all([call1(), call2()])', 'await call1(); await call2();'], correct: 'await Promise.all([call1(), call2()])', explanation: 'Promise.all runs promises concurrently, significantly reducing total wait time.' },
      { id: 'j2_2', text: 'What happens if a Promise in Promise.all() rejects?', options: ['The entire Promise.all rejects immediately.', 'It waits for the others and returns null for the rejected one.'], correct: 'The entire Promise.all rejects immediately.', explanation: 'Promise.all fails fast. If one rejects, the whole batch rejects. (Promise.allSettled prevents this).' }
    ],
    'Event Loop': [
      { id: 'j3_1', text: 'Scenario: You run `setTimeout(() => console.log("A"), 0)` and `Promise.resolve().then(() => console.log("B"))`. Which logs first?', options: ['B logs first.', 'A logs first.'], correct: 'B logs first.', explanation: 'Promises go to the Microtask queue, which is processed before the Macrotask queue (setTimeout).' },
      { id: 'j3_2', text: 'Why is JavaScript considered single-threaded?', options: ['It has only one call stack and executes one piece of code at a time.', 'It can only run on a single CPU core.'], correct: 'It has only one call stack and executes one piece of code at a time.', explanation: 'JS uses an event loop to handle concurrency despite having only one main execution thread.' }
    ],
    'Scope & Hoisting': [
      { id: 'j4_1', text: 'What is the difference between let and var regarding scoping?', options: ['let is block-scoped, var is function-scoped.', 'let is globally scoped, var is block-scoped.'], correct: 'let is block-scoped, var is function-scoped.', explanation: 'var ignores block boundaries like if statements and loops, let respects them.' },
      { id: 'j4_2', text: 'Scenario: You try to access a `let` variable before it is declared. What happens?', options: ['It throws a ReferenceError due to the Temporal Dead Zone.', 'It returns undefined.'], correct: 'It throws a ReferenceError due to the Temporal Dead Zone.', explanation: 'Unlike var, let and const are not initialized with undefined during hoisting.' }
    ],
    'Prototypes': [
      { id: 'j5_1', text: 'When you call a method on an object that doesn\'t exist on the object itself, where does JavaScript look next?', options: ['Up the prototype chain.', 'In the global window object.'], correct: 'Up the prototype chain.', explanation: 'JS delegates missing properties to the object\'s prototype.' },
      { id: 'j5_2', text: 'Scenario: You want to create a new object that inherits from an existing object `animal`. How?', options: ['Object.create(animal)', 'new Object(animal)'], correct: 'Object.create(animal)', explanation: 'Object.create sets the prototype of the newly created object to the provided object.' }
    ],
    'Array Methods': [
      { id: 'j6_1', text: 'Which array method returns a new array by applying a function to every element without modifying the original array?', options: ['map()', 'forEach()'], correct: 'map()', explanation: 'map() is a pure function that transforms data.' },
      { id: 'j6_2', text: 'Scenario: You need to calculate the sum of an array of numbers. Which method is most appropriate?', options: ['reduce()', 'filter()'], correct: 'reduce()', explanation: 'reduce() accumulates a single value from an array.' }
    ],
    'DOM Manipulation': [
      { id: 'j7_1', text: 'Scenario: You have a list of 1000 items. Attaching a click listener to each is slow. What should you do?', options: ['Use Event Delegation by attaching one listener to the parent list.', 'Use a setTimeout to attach the listeners slowly over time.'], correct: 'Use Event Delegation by attaching one listener to the parent list.', explanation: 'Event delegation leverages event bubbling to handle events on dynamic or multiple children efficiently.' },
      { id: 'j7_2', text: 'What is the difference between innerHTML and textContent?', options: ['textContent sets raw text and ignores HTML tags, which prevents XSS attacks.', 'innerHTML is faster to render than textContent.'], correct: 'textContent sets raw text and ignores HTML tags, which prevents XSS attacks.', explanation: 'textContent is safer when rendering user input.' }
    ],
    'Value vs Reference': [
      { id: 'j8_1', text: 'Scenario: `const a = { x: 1 }; const b = a; b.x = 2;` What is the value of `a.x`?', options: ['2', '1'], correct: '2', explanation: 'Objects are assigned by reference. Both `a` and `b` point to the same memory location.' },
      { id: 'j8_2', text: 'How do you create a shallow copy of an object to avoid mutating the original?', options: ['const copy = { ...original };', 'const copy = original;'], correct: 'const copy = { ...original };', explanation: 'The spread operator creates a new object with the same top-level properties.' }
    ],
    'Error Handling': [
      { id: 'j9_1', text: 'Scenario: You are parsing a JSON string from an API. How should you handle potential parsing failures safely?', options: ['Wrap JSON.parse() in a try...catch block.', 'Use an if statement to check if the string contains curly braces.'], correct: 'Wrap JSON.parse() in a try...catch block.', explanation: 'JSON.parse() throws a synchronous exception if the string is invalid.' },
      { id: 'j9_2', text: 'What does the `finally` block do in a try...catch statement?', options: ['It executes code after try/catch regardless of whether an error occurred or not.', 'It only executes if an error was successfully caught.'], correct: 'It executes code after try/catch regardless of whether an error occurred or not.', explanation: 'Useful for cleanup tasks like closing loading spinners.' }
    ],
    'ES6+ Features': [
      { id: 'j10_1', text: 'What is object destructuring?', options: ['Extracting properties from an object into distinct variables.', 'Deleting properties from an object permanently.'], correct: 'Extracting properties from an object into distinct variables.', explanation: 'Example: const { name } = user;' },
      { id: 'j10_2', text: 'Scenario: You want to merge two arrays `arr1` and `arr2` into a new array. What is the modern ES6 way?', options: ['[...arr1, ...arr2]', 'arr1.concat(arr2)'], correct: '[...arr1, ...arr2]', explanation: 'The spread operator is the concise standard for merging iterables.' }
    ]
  },
  express: {
    'Middleware': [
      { id: 'e1_1', text: 'Scenario: You want to log the method and URL of every incoming Express request. Where do you put the middleware?', options: ['app.use((req, res, next) => { ... }) at the top of the file before any routes.', 'Inside every single route handler.'], correct: 'app.use((req, res, next) => { ... }) at the top of the file before any routes.', explanation: 'Express processes middleware sequentially. Putting it at the top ensures it runs for all requests.' },
      { id: 'e1_2', text: 'What happens if you forget to call `next()` in a middleware function?', options: ['The request hangs indefinitely and never reaches the route handler.', 'Express automatically skips to the next route after 5 seconds.'], correct: 'The request hangs indefinitely and never reaches the route handler.', explanation: 'Express relies entirely on next() to pass control down the chain.' }
    ],
    'Routing': [
      { id: 'e2_1', text: 'How do you extract a dynamic URL parameter (like ID) in an Express route `/users/:id`?', options: ['req.params.id', 'req.query.id'], correct: 'req.params.id', explanation: 'req.params holds route parameters, req.query holds query string parameters.' },
      { id: 'e2_2', text: 'Scenario: You are building a large API. How should you organize routes to keep `server.js` clean?', options: ['Use express.Router() to modularize routes into separate files.', 'Create a giant switch statement.'], correct: 'Use express.Router() to modularize routes into separate files.', explanation: 'Routers behave like mini-applications, perfect for organizing endpoints.' }
    ],
    'Error Handling': [
      { id: 'e3_1', text: 'What is the signature of an Express error-handling middleware?', options: ['(err, req, res, next) => { ... }', '(req, res, next, err) => { ... }'], correct: '(err, req, res, next) => { ... }', explanation: 'Express specifically recognizes middleware with 4 arguments as error handlers.' },
      { id: 'e3_2', text: 'Scenario: You throw a synchronous error inside a route. Will Express catch it?', options: ['Yes, Express automatically catches synchronous errors and passes them to the error handler.', 'No, it will crash the server.'], correct: 'Yes, Express automatically catches synchronous errors and passes them to the error handler.', explanation: 'Sync errors are caught. Async errors must be passed manually via next(err).' }
    ],
    'Security': [
      { id: 'e4_1', text: 'Which popular middleware helps secure Express apps by setting various HTTP headers?', options: ['Helmet', 'Cors'], correct: 'Helmet', explanation: 'Helmet mitigates common web vulnerabilities like XSS and clickjacking via headers.' },
      { id: 'e4_2', text: 'Scenario: You want to allow your frontend on `localhost:3000` to call your backend on `localhost:5000`. What do you need?', options: ['CORS (Cross-Origin Resource Sharing) middleware.', 'A WebSocket proxy.'], correct: 'CORS (Cross-Origin Resource Sharing) middleware.', explanation: 'Browsers block cross-origin requests by default for security.' }
    ],
    'Request Body Parsing': [
      { id: 'e5_1', text: 'In Express 4.16+, how do you parse incoming JSON payloads?', options: ['app.use(express.json())', 'app.use(bodyParser.json())'], correct: 'app.use(express.json())', explanation: 'Express now includes JSON parsing natively without the external body-parser package.' },
      { id: 'e5_2', text: 'Scenario: You are uploading an image file from a form. Can `express.json()` handle this?', options: ['No, you need a multipart/form-data parser like Multer.', 'Yes, it handles all binary data automatically.'], correct: 'No, you need a multipart/form-data parser like Multer.', explanation: 'Standard body parsers don\'t understand multipart file streams.' }
    ],
    'Performance': [
      { id: 'e6_1', text: 'What is a highly recommended practice for running Express in production?', options: ['Set NODE_ENV="production" so Express caches views and limits verbose error messages.', 'Run it using `nodemon`.'], correct: 'Set NODE_ENV="production" so Express caches views and limits verbose error messages.', explanation: 'Express natively optimizes performance and hides stack traces when set to production.' },
      { id: 'e6_2', text: 'Scenario: You are serving static assets (images, CSS). Should Express do this in production?', options: ['Ideally no, a reverse proxy like Nginx or a CDN should serve static files.', 'Yes, Express is highly optimized for static file delivery.'], correct: 'Ideally no, a reverse proxy like Nginx or a CDN should serve static files.', explanation: 'Node is single-threaded; offloading static files frees it to handle dynamic API logic.' }
    ],
    'Authentication': [
      { id: 'e7_1', text: 'Scenario: You issue a JWT upon login. Where is the most secure place for the frontend to store it to prevent XSS?', options: ['An HttpOnly cookie.', 'LocalStorage.'], correct: 'An HttpOnly cookie.', explanation: 'HttpOnly cookies cannot be accessed via JavaScript, mitigating XSS token theft.' },
      { id: 'e7_2', text: 'How do you protect a specific Express route requiring authentication?', options: ['Create an auth middleware that verifies the token and place it before the route handler.', 'Check the password inside the route handler.'], correct: 'Create an auth middleware that verifies the token and place it before the route handler.', explanation: 'Middleware acts as a gatekeeper for protected endpoints.' }
    ],
    'Database Integration': [
      { id: 'e8_1', text: 'Why is it dangerous to directly concatenate user input into a SQL query in an Express app?', options: ['It causes SQL Injection vulnerabilities.', 'It causes memory leaks.'], correct: 'It causes SQL Injection vulnerabilities.', explanation: 'Always use parameterized queries or an ORM to sanitize inputs.' },
      { id: 'e8_2', text: 'Scenario: A database query takes 5 seconds to resolve. How does this affect your Express server?', options: ['It keeps the connection open for 5 seconds, but other requests can still be processed concurrently.', 'The entire server stops and waits for 5 seconds.'], correct: 'It keeps the connection open for 5 seconds, but other requests can still be processed concurrently.', explanation: 'Node\'s async nature handles I/O operations non-blockingly.' }
    ],
    'View Engines': [
      { id: 'e9_1', text: 'Which method renders an HTML template and sends it to the client?', options: ['res.render()', 'res.send()'], correct: 'res.render()', explanation: 'render compiles a template (like EJS or Pug) into HTML.' },
      { id: 'e9_2', text: 'Scenario: You are building a pure REST API. Do you need a view engine?', options: ['No, APIs typically return JSON via res.json().', 'Yes, APIs require a view engine to format JSON.'], correct: 'No, APIs typically return JSON via res.json().', explanation: 'REST APIs separate the frontend view completely from the backend data.' }
    ],
    'Session Management': [
      { id: 'e10_1', text: 'What is the primary difference between Session-based auth and JWT-based auth in Express?', options: ['Sessions store state on the server memory/DB, JWTs are stateless and store data in the token.', 'JWTs are stored in the server, Sessions are sent to the client.'], correct: 'Sessions store state on the server memory/DB, JWTs are stateless and store data in the token.', explanation: 'JWT is stateless, making it highly scalable without DB lookups.' },
      { id: 'e10_2', text: 'Scenario: You use `express-session` with the default MemoryStore in production. What is the risk?', options: ['MemoryStore leaks memory and doesn\'t scale across multiple Node processes.', 'It encrypts data too heavily, slowing down requests.'], correct: 'MemoryStore leaks memory and doesn\'t scale across multiple Node processes.', explanation: 'In production, use Redis or MongoDB for session storage.' }
    ]
  },
  mongodb: {
    'Documents & Collections': [
      { id: 'm1_1', text: 'Scenario: You insert a document into a collection without an `_id` field. What happens?', options: ['MongoDB automatically generates a unique ObjectId for the `_id` field.', 'It throws a validation error.'], correct: 'MongoDB automatically generates a unique ObjectId for the `_id` field.', explanation: 'Every document requires a primary key, and Mongo handles this automatically.' },
      { id: 'm1_2', text: 'In MongoDB, how does a Collection differ from a relational SQL table?', options: ['Collections are schemaless; documents within can have different structures.', 'Collections require rigid schema definitions before inserting data.'], correct: 'Collections are schemaless; documents within can have different structures.', explanation: 'MongoDB offers flexible schema design by default.' }
    ],
    'Queries': [
      { id: 'm2_1', text: 'Which operator allows you to search for a value within an array in a query?', options: ['$in', '$within'], correct: '$in', explanation: '$in matches any of the values specified in an array.' },
      { id: 'm2_2', text: 'Scenario: You want to find users older than 25. Which query is correct?', options: ['{ age: { $gt: 25 } }', '{ age: > 25 }'], correct: '{ age: { $gt: 25 } }', explanation: 'MongoDB uses JSON-like syntax with query operators prefixed by $.' }
    ],
    'Aggregation Framework': [
      { id: 'm3_1', text: 'Scenario: You need to calculate the total sales for a specific product. Which aggregation pipeline stages do you use?', options: ['$match followed by $group with a $sum accumulator.', '$find followed by $reduce.'], correct: '$match followed by $group with a $sum accumulator.', explanation: '$match filters the documents, and $group aggregates them.' },
      { id: 'm3_2', text: 'What does the $lookup stage do in an aggregation pipeline?', options: ['It performs a left outer join to an unsharded collection in the same database.', 'It searches a text index for keywords.'], correct: 'It performs a left outer join to an unsharded collection in the same database.', explanation: '$lookup is MongoDB\'s equivalent to a SQL JOIN.' }
    ],
    'Indexes': [
      { id: 'm4_1', text: 'Scenario: A query searching users by email is very slow. How do you optimize it?', options: ['Create an index on the email field: db.users.createIndex({ email: 1 }).', 'Increase the server\'s RAM.'], correct: 'Create an index on the email field: db.users.createIndex({ email: 1 }).', explanation: 'Indexes allow MongoDB to find documents without a full collection scan.' },
      { id: 'm4_2', text: 'What is a drawback of creating too many indexes?', options: ['They slow down write operations (inserts, updates, deletes) because indexes must be updated.', 'They reduce the accuracy of queries.'], correct: 'They slow down write operations (inserts, updates, deletes) because indexes must be updated.', explanation: 'Indexes trade write performance and disk space for read performance.' }
    ],
    'Updates': [
      { id: 'm5_1', text: 'Which update operator is used to modify an existing field or add it if it doesn\'t exist?', options: ['$set', '$put'], correct: '$set', explanation: '$set replaces the value of a field with the specified value.' },
      { id: 'm5_2', text: 'Scenario: You want to push a new comment object into a user\'s comments array. Which operator?', options: ['$push', '$add'], correct: '$push', explanation: '$push appends a specified value to an array.' }
    ],
    'Data Modeling': [
      { id: 'm6_1', text: 'When should you embed data (subdocuments) vs reference data (ObjectId refs)?', options: ['Embed when data is frequently read together and the array won\'t grow unbounded.', 'Always use references to simulate SQL joins.'], correct: 'Embed when data is frequently read together and the array won\'t grow unbounded.', explanation: 'Embedding provides better read performance but risks hitting the 16MB document size limit.' },
      { id: 'm6_2', text: 'Scenario: A blog post has millions of comments. How should you model the comments?', options: ['Reference them: store the PostId on a separate Comments collection.', 'Embed them: store all comments in an array inside the Post document.'], correct: 'Reference them: store the PostId on a separate Comments collection.', explanation: 'Unbounded arrays lead to massive document sizes and performance degradation.' }
    ],
    'Transactions': [
      { id: 'm7_1', text: 'Does MongoDB support multi-document ACID transactions?', options: ['Yes, starting in version 4.0 on replica sets.', 'No, MongoDB only guarantees atomicity at the single-document level.'], correct: 'Yes, starting in version 4.0 on replica sets.', explanation: 'MongoDB introduced true multi-document ACID transactions for complex operations.' },
      { id: 'm7_2', text: 'Scenario: You are transferring funds between two bank accounts in MongoDB. What feature ensures neither or both updates occur?', options: ['A Session with startTransaction() and commitTransaction().', 'A BulkWrite operation.'], correct: 'A Session with startTransaction() and commitTransaction().', explanation: 'Transactions ensure atomicity across multiple operations.' }
    ],
    'Replication': [
      { id: 'm8_1', text: 'What is the primary purpose of a Replica Set in MongoDB?', options: ['High availability, data redundancy, and automatic failover.', 'Distributing data across multiple regions to reduce document size.'], correct: 'High availability, data redundancy, and automatic failover.', explanation: 'Replica sets maintain multiple copies of data.' },
      { id: 'm8_2', text: 'Scenario: The Primary node in a replica set goes offline. What happens?', options: ['The Secondary nodes hold an election to promote a new Primary.', 'The database goes completely offline until manually restarted.'], correct: 'The Secondary nodes hold an election to promote a new Primary.', explanation: 'Automatic failover is a core feature of MongoDB replica sets.' }
    ],
    'Sharding': [
      { id: 'm9_1', text: 'What problem does Sharding solve in MongoDB?', options: ['Horizontal scaling by distributing large datasets across multiple machines.', 'Encrypting data at rest.'], correct: 'Horizontal scaling by distributing large datasets across multiple machines.', explanation: 'When a dataset outgrows a single machine, sharding splits it.' },
      { id: 'm9_2', text: 'Scenario: You choose a poor Shard Key where all new inserts have sequentially increasing values. What is the issue?', options: ['It creates a "hot shard", where one machine handles all the write load, defeating the purpose.', 'The values will overflow and cause database corruption.'], correct: 'It creates a "hot shard", where one machine handles all the write load, defeating the purpose.', explanation: 'A good shard key distributes read and write load evenly across all shards.' }
    ],
    'Mongoose ODM': [
      { id: 'm10_1', text: 'What is Mongoose primarily used for in a Node.js environment?', options: ['Providing strict schema validation and an object-data modeling layer on top of MongoDB.', 'Replacing MongoDB entirely with an in-memory alternative.'], correct: 'Providing strict schema validation and an object-data modeling layer on top of MongoDB.', explanation: 'Mongoose enforces structure on MongoDB\'s flexible documents.' },
      { id: 'm10_2', text: 'Scenario: You define a Mongoose schema and want a field to be unique. How?', options: ['{ type: String, unique: true }', '{ type: String, distinct: true }'], correct: '{ type: String, unique: true }', explanation: 'unique: true tells Mongoose to create a unique index in MongoDB.' }
    ]
  }
};

// Expand each concept to 10 questions (so 100 questions per technology),
// by generating scenario variants from the existing seed questions.
const TARGET_QUESTIONS_PER_CONCEPT = 10;

const SCENARIO_PREFIXES = [
  'Scenario',
  'Case Study',
  'Situation',
  'Real-World Task',
  'Project Setup',
  'Design Challenge',
];

const CONTEXT_PHRASES = [
  'a production team project',
  'a real interview-style scenario',
  'a responsive web build',
  'an accessibility audit',
  'during a sprint planning review',
  'while optimizing performance',
];

function makeVariantText(originalText, variantIndex) {
  const prefix = SCENARIO_PREFIXES[variantIndex % SCENARIO_PREFIXES.length];
  const context = CONTEXT_PHRASES[variantIndex % CONTEXT_PHRASES.length];

  // If the seed already starts with "Scenario:", swap the label to keep it natural.
  if (/^Scenario:/i.test(originalText)) {
    return originalText.replace(/^Scenario:/i, `${prefix}:`);
  }

  // Otherwise, wrap the question in a new scenario context.
  return `${prefix}: In ${context}, ${originalText}`;
}

function expandQuestionPool(seedPool, targetPerConcept = TARGET_QUESTIONS_PER_CONCEPT) {
  const expanded = {};

  Object.entries(seedPool).forEach(([technology, conceptsObj]) => {
    expanded[technology] = {};

    Object.entries(conceptsObj).forEach(([concept, seedQuestions]) => {
      const result = [];
      const perSeed = Math.ceil(targetPerConcept / seedQuestions.length);

      for (let seedIndex = 0; seedIndex < seedQuestions.length; seedIndex++) {
        for (let v = 0; v < perSeed && result.length < targetPerConcept; v++) {
          const seed = seedQuestions[seedIndex];
          const variantIndex = seedIndex * perSeed + v;
          result.push({
            ...seed,
            id: `${seed.id}_v${v + 1}`,
            text: makeVariantText(seed.text, variantIndex),
          });
        }
      }

      expanded[technology][concept] = result;
    });
  });

  return expanded;
}

const questionsPool = expandQuestionPool(questionsSeedPool);

// Fallback for missing technologies
const getFallbackConcepts = (skillName) => {
  const concepts = [
    'Architecture', 'Security', 'Performance', 'State Management', 'Data Flow',
    'Error Handling', 'Deployment', 'Testing', 'Best Practices', 'Syntax & Core'
  ];
  const obj = {};
  concepts.forEach(c => {
    obj[c] = [
      { id: `${skillName}_${c}_1`, text: `Scenario: Hard question about ${skillName} ${c}?`, options: ['Correct Option', 'Incorrect Option'], correct: 'Correct Option', explanation: 'Explanation here.' },
      { id: `${skillName}_${c}_2`, text: `Moderate question about ${skillName} ${c}?`, options: ['Correct Option', 'Incorrect Option'], correct: 'Correct Option', explanation: 'Explanation here.' }
    ];
  });
  return obj;
};

function shuffleOptions(options = []) {
  const shuffled = [...options];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function ensureFourOptions(question, distractorPool) {
  const uniqueOptions = new Set(Array.isArray(question.options) ? question.options : []);
  uniqueOptions.add(question.correct);

  const candidates = shuffleOptions(
    distractorPool.filter((option) => option && option !== question.correct && !uniqueOptions.has(option))
  );

  for (const candidate of candidates) {
    if (uniqueOptions.size >= 4) break;
    uniqueOptions.add(candidate);
  }

  while (uniqueOptions.size < 4) {
    uniqueOptions.add(`None of the above (${uniqueOptions.size + 1})`);
  }

  return shuffleOptions(Array.from(uniqueOptions).slice(0, 4));
}

function getQuestionBankForSkill(skill) {
  const raw = skill.toLowerCase().trim();
  const normalizedSkillMap = {
    'node': 'nodejs',
    'node.js': 'nodejs',
    'nodejs': 'nodejs',
    'node js': 'nodejs',
    'express': 'express',
    'mongo': 'mongodb',
    'mongo.db': 'mongodb',
    'mongo db': 'mongodb',
    'mongodb': 'mongodb',
    'reactjs': 'react',
    'react.js': 'react',
    'react': 'react',
    'html': 'html',
    'css': 'css',
    'javascript': 'javascript'
  };
  const normalized = normalizedSkillMap[raw] || raw.replace(/[\.\s]/g, '');
  let conceptsObj = questionsPool[normalized];
  
  if (!conceptsObj) {
    // Expand fallback concepts into enough scenario variants so each topic still has a large bank.
    const fallbackSeeds = getFallbackConcepts(normalized);
    conceptsObj = expandQuestionPool({ [normalized]: fallbackSeeds }, TARGET_QUESTIONS_PER_CONCEPT)[normalized];
  }

  // Flatten all available questions into a single pool
  const allQuestions = [];
  Object.keys(conceptsObj).forEach(concept => {
    conceptsObj[concept].forEach(q => {
      allQuestions.push({ ...q, concept });
    });
  });

  const distractorPool = allQuestions
    .flatMap((q) => (Array.isArray(q.options) ? q.options : []))
    .filter((option) => option && option !== 'Correct Option');

  const normalizedQuestions = allQuestions.map((q) => ({
    ...q,
    options: ensureFourOptions(q, distractorPool)
  }));

  // Shuffle so question order isn't identical every time.
  return normalizedQuestions.sort(() => 0.5 - Math.random());
}

function getQuestionsForSkill(skill, questionCount = 15, maxPerConcept = 3) {
  const questionBank = getQuestionBankForSkill(skill);
  const finalQuestions = [];
  const conceptCounts = {};

  for (const q of questionBank) {
    if (finalQuestions.length >= questionCount) break;

    const currentCount = conceptCounts[q.concept] || 0;
    if (currentCount < maxPerConcept) {
      finalQuestions.push(q);
      conceptCounts[q.concept] = currentCount + 1;
    }
  }

  return finalQuestions;
}

module.exports = { getQuestionsForSkill, getQuestionBankForSkill };
