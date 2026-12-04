# Week 1 reflection

1. What is the difference between building a UI imperatively (plain DOM code) and declaratively (React)?
   I need to write the steps to change the webpage when using plain DOM code. In React, I just need to describe what I want to display and it will handle the updates for me.

2. Why must a component name start with a capital letter?
   So that React can recognize it as a component instead of a normal HTML tag.

3. What does a fragment <>...</> do, and why not just use a <div>?
   A fragment is used to group multiple elements without the need of adding an extra element to the webpage. We use it instead of <div> because it keeps our code structure cleaner.

4. Name one benefit of splitting the UI into small components.
   One benefit is that it makes my code easier to manage and understand. For example, I can edit the VendorCard file separately in my CampusEats project.

## Week 6 reflection

### Question 1: Explain, step by step, what happens from the moment you click Place order until the new order appears on your Orders page. Name the functions in your own code that run, and say why you never call setOrders yourself.

When I click the Place Order button, the handlePlaceOrder() function in CartPage.jsx is called. This function then calls placeOrders() from orders.js to save the order details into Firestore. If the cart contains items from different vendors, placeOrders() separates them and creates an order for each vendor using writeBatch(). After the orders are successfully saved, the clearCart() function clears the cart, and navigate("/orders") redirects me to the Orders page. On this page, the useMyOrders() hook calls subscribeToMyOrders() to retrieve my orders from Firestore. The onSnapshot() listener automatically detects the new orders and updates the React state through setOrders() inside the hook. Therefore, I do not need to call setOrders() myself in CartPage.jsx because the Firestore listener handles the updates automatically.

### Question 2: Why is orders a top-level collection, and why does each order copy vendorName and each item’s name and price instead of storing only IDs?

The orders collection is stored at the top level in Firestore because students can order food from different vendors. This makes it easier to retrieve all orders belongs to a student using their studentUid and without checking each vendor separately. Each order also stores the vendorName, item names and prices instead of only storing their IDs. This is important because the vendor might change their menu information in the future. For example, if a vendor increases the price of Nasi Lemak from RM5 to RM7, the student's previous order should still show the original price of RM5. By copying these details, the system can keep an accurate order history and display the order information without needing to retrieve the menu items again.

### Question 3: Your personal feature: which Firestore path and fields hold its data, and which line of your code reads it? Paste that line.

My personal feature is sorting menu items by price and popularity using Cloud Firestore. The menu data is stored at vendors/{vendorId}/menu/{itemId}, where each menu document contains fields such as price and popularity. In src/services/vendors.js, the subscribeToMenu() function uses Firestore's orderBy() to retrieve the menu items in the selected order. For example, the following line sorts the menu items from the lowest price to the highest price:

menuQuery = query(menuRef, orderBy("price", "asc"));

The application also supports sorting by highest price and highest popularity using different orderBy() queries. Since the function uses onSnapshot(), any changes to the price or popularity in Firestore will automatically update the menu without refreshing the page.

## Week 7 reflection

### Question 1:Copy one rule from your firestore.rules (the order or the menu rule) and explain it line by line: who is allowed, and which condition stops everyone else.

match /menu/{itemId} {
allow read: if true;
allow write: if isAdmin() || (signedIn() && vendorOwner(vendorId) == request.auth.uid);
}

The first line identifies the menu documents under each vendor in Firestore. The allow read: if true line allows everyone to view the menu items including users who have not logged in. Next, the isAdmin() condition allows an admin to make changes to the menu. Moreover, the signedIn() condition checks whether the user has logged in. The vendorOwner(vendorId) == request.auth.uid condition checks whether the current user is the owner of the shop. If the user is neither an admin nor the shop owner, Firestore will reject the write request. Lastly, I tested this rule in the Rules Playground and confirmed that a student cannot change the price or popularity of a menu item.

### Question 2: For users, vendors, menu and orders: who can read and who can write each one, according to your rules?

For the users collection, users can read and update their own profile but they cannot change their own role. New users only can create their own profile with the student role, while admins can read, update and delete user profiles. Next, for the vendors collection, everyone can read approved shops, while admins and shop owners can also read the relevant unapproved shops. Other than that, signed-in users can submit their own unapproved vendor applications, while shop owners can update their shop information without changing its ownership or approval status, and admins can manage all shops. For the menu subcollection, everyone can read the menu items but only admins and the shop owner can make changes. For the orders collection, students can read their own orders, vendors can read orders assigned to them and admins can read all orders. Students can create their own order with the received status and correct vendor owner information, but they only can change the pickup time or cancel an order while the status is still received. Lastly, vendors can update the status of orders assigned to them but they cannot change other order details.

### Question 3: Why is hiding the vendor buttons in React not enough to stop a student changing a menu price? What actually stops it?

Hiding the vendor buttons in React only prevents students from seeing the buttons on the webpage. It does not actually prevent them from sending a request directly to Firestore using the browser developer tools. For example, a student could try to use the updateDoc() function to change the price of a menu item without using the vendor dashboard. The Firestore security rules are responsible for checking whether the user has permission to perform the requested action. If the student is not the shop owner or admin, Firestore will reject the request. I tested this using the Rules Playground and the student's request to update the menu price was denied. This shows that hiding buttons helps manage the user interface but Firestore security rules provide the actual protection.

## Week 8 reflection

### Question 1: List your tests (at least 3). For each: what it checks, and what bug it would catch.

I created four test files using Vitest and React Testing Library to check different parts of my CampusEats application. First, the validation.test.js file checks whether the checkout form accepts valid information, detects missing fields and rejects pickup times outside the opening hours. This helps prevent users from submitting incomplete or invalid orders. Next, the MenuItemCard.test.jsx file checks whether the menu item displays the correct name and price, calls the add-to-cart function and disables the button when an item is sold out. Moreover, the ProtectedRoute.test.jsx file checks whether guests are redirected to the login page and signed-in users can access the protected page which helps to detect the incorrect authentication behaviour. Lastly, for my personal feature, the features.test.js file checks whether menu items are sorted correctly by price and popularity without modifying the original array. I also change the pickup time limit from 22:00 to 23:59 to see whether the validation test could detect the error. After that, I am restoring the correct time limit and completing my personal feature tests and all 11 automated tests passed successfully.

### Question 2: Your deployment: the steps you ran, your live URL, and one problem you hit with its fix.

First, I checked that the Firebase CLI was installed and ran firebase init hosting to configure Firebase Hosting using my existing Firebase project. Then, I select dist as the public directory and configured the application as a single-page application. Next, I update the firebase.json to include the Firestore security rules and rewrite that directs requests to index.html. One problem I encountered during the deployment preparation was that npm audit reported several dependency vulnerabilities. I ran npm audit fix to resolve some of them without forcing a downgrade of Firebase. After that, I added the deployment script to package.json and ran npm run deploy to build and publish my application. My live application is available at https://campuseats-2419572.web.app. Lastly, I tested the live website on my browser and phone to make sure that login, ordering, sorting and direct page navigation worked correctly.

### Question 3: One decision from Weeks 5–8 you would make differently now, and why.

One decision I would make differently is how I implement the sorting logic for my personal feature in Week 6. Previously, I used Firestore's orderBy() function directly inside the subscribeToMenu() function to sort menu items by price and popularity. Although this approach worked, it made the sorting logic more difficult to test independently without involving Firebase. In Week 8, I moved the sorting logic into a pure function called sortMenu() in features.js and used it inside vendors.js. So, this allows me to test the sorting behaviour using sample menu data without connecting to Firestore. Since my shop has small number of menu items, sorting them on the customer side is suitable for my application. If I can develop CampusEats again, I would separate suitable business logic into reusable functions earlier so that my code would be easier to maintain and test.
