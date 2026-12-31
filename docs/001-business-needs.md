# PopCan Business Needs

This file lists what the app needs. Some needs are not built yet.

`!!!` = the team needs to decide.

## all-pages

- user can see "PopCan" as the browser tab title
- user can use the app on phone, tablet and computer
- user's data is saved and stays after page reload
- user's data is the same on all their devices
- user sees a loading state while data is loading
- user sees an error message when something fails
- user sees a "not found" page when a link is wrong
- user must sign in to like, save, follow, rate or review
- app has no "friends", only followers and following
- other users cannot see private data
- user can browse without signing in
- user sees a sign-in popup when they click something that needs sign-in
- system imports songs, artist names and credits from my903 on a schedule and saves them in the database
- album covers are default pictures, and an artist without a photo has a default avatar in the MVP
- song's release date is the date my903 published it
- Spotify and Apple Music are only for playing songs
- app has no admin page in the MVP
- app has light mode only in the MVP

## sign-in

- user can see the PopCan logo
- user can see "Sign In or Create Your Account"
- new user and old user use the same page
- user can type their email
- user must enter a valid email to continue
- browser can fill in the email for the user
- user can click "Continue with Email"
- new email user gets a 6-digit code by email
- new email user goes to the code page
- user can click "Continue with Google"
- page has no header and no sidebar
- old user with a password sees a password box below the email after clicking "Continue with Email"
- old user goes to home after typing the correct password
- user can reset a forgotten password
- new Google user sees the terms page
- old Google user goes to home
- system takes the name from Google and does not ask the user for it
- same email from Google and email sign-up is one account
- new account starts with one sign-in method: password or Google
- user can turn on the other sign-in method in settings
- user with only a password who clicks "Continue with Google" is told to use the password
- user with only Google who types their email is told to click "Continue with Google"

## sign-in/verify

- user can see "Enter the 6-digit code we sent to your email address"
- user can see 6 boxes for the code
- user can type numbers only
- user can type right away when the page opens
- user can see a blinking cursor in the next box
- user can paste the code
- phone or browser can fill in the code for the user
- "Confirm" button is off until 6 numbers are typed
- user can click "Confirm"
- system checks the code is correct
- user sees an error when the code is wrong
- user sees an error when the code is too old
- user can click "Resend" to get a new code
- old code stops working after a new code is sent
- user can click "Back" to go to sign-in
- user can see their email on the page
- code stops working after 10 minutes
- user can try a code 5 times
- user can click "Resend" again after 30 seconds
- old user signs in with password or Google and goes straight to home
- new email user creates a password after the code, before the terms page
- user who left before finishing the terms or name page sees it on the next sign-in

## sign-in/terms

- user can see "Terms of Service"
- user can see "To get started, please review and agree to our Terms of Service and Privacy Policy."
- user can open and read the Terms of Service
- user can open and read the Privacy Policy
- user must tick the "I agree" box to continue
- user can click "Accept and Continue"
- system saves that the user agreed, and the date
- new email user goes to the name page, and new Google user goes to home
- links open in a popup
- user agrees once only, even if the terms change later
- team writes the terms text for the MVP
- app has no minimum age

## sign-in/name

- user can see "Enter your name"
- user can see why the app asks for a name (others can know who shares songs, playlists and reviews)
- page has no logo
- user must enter a name in one box, in any order (e.g. "Amy Chan" or "陳大文")
- name with only spaces is not allowed
- browser can fill in the name for the user
- user can click "Continue"
- system saves the name
- user goes to home
- name is max 50 letters
- user has a name, but no username
- system gives each user an ID

## header

- user can see the header on all pages except sign-in pages
- header stays at the top when user scrolls
- user can click the menu button to make the sidebar small or big
- user can click the logo to go to home
- user can use the search bar
- user can click the bell to see notifications
- user can click the account icon to open a menu
- menu has "Playlists"
- menu has "Listened Songs"
- menu has "Liked Songs"
- menu has "Reviews"
- menu has "Community"
- menu has "Settings"
- menu has "Sign out"
- user can sign out
- account icon does a small animation when user adds a song to a playlist
- user goes to home after sign out
- account icon shows the user's photo, or a default icon when there is no photo
- menu has no "My profile" link

## sidebar

- user can go to "Home"
- user can go to "Songs"
- user can go to "Playlists"
- user can go to "Social"
- user can see which page is open (highlight)
- small sidebar shows icons only
- small sidebar shows the name when mouse is on an icon
- sidebar is a slide-out menu on phones
- user can open the Terms of Service and Privacy Policy from small "Terms" and "Privacy" links at the bottom left
- small sidebar hides the "Terms" and "Privacy" links

## terms and privacy

- anyone can read the Terms of Service at `/terms` and the Privacy Policy at `/privacy`, without signing in

## search

- user can type in the search box
- user sees results while typing
- search does not care about big or small letters
- user can filter by "All", "Songs", "Albums", "Artists" or "Playlists"
- user sees max 4 results in each group
- song result shows picture, title, year and artist
- album result shows picture, title, year and artist
- artist result shows picture, name and roles
- playlist result shows picture, name and "Playlist"
- user can click a song to open the song page
- user can click an album to open the album page
- user can click an artist to open the artist page
- user can click a playlist to open the playlist page
- search box clears after user clicks a result
- user can click "X" to clear the search
- user can click outside to close the results
- user can click the search box again to reopen the results
- user sees 'No results for "xxx"' when nothing is found
- only "Public" playlists show in search
- song search matches the title and the artist name
- search bar does not find other users for now
- user sees "Recently Searched" when they click the search box and have not typed anything
- user can press Enter to open a full results page

## notifications

- user sees a red dot on the bell when there is something new
- user can click the bell to see a list
- user can scroll the list
- user gets a notification when someone follows them
- user gets a notification when someone likes their review
- each item shows photo, name, message and time (e.g. 5m, 1h, 2d, 1w)
- newest item is at the top
- new items have a red dot
- items are marked as read when user closes the list
- user can click a follow item to open that person's profile
- user can click a like item to open their Reviews page
- user sees a message when the list is empty
- user gets no notifications from blocked users
- list shows all notifications from the last 5 days, read or not
- list also shows older notifications that are not read yet
- notifications show in the app only, not by email
- user can turn notifications off in settings
- new notification shows after page reload, even when the list is already open

## home

- user can see "New Hits" songs
- user can see "Popular Artists"
- user can see "Popular Hits" songs
- each song shows picture, title and artist
- each artist shows photo and name
- user can scroll each row left and right
- user can click arrow buttons to scroll
- arrow buttons show only when there is more to see
- user can click a song to open the song page
- user can click an artist to open the artist page
- user sees "Nothing here yet." when a row is empty
- "New Hits" shows songs released in the last 7 days
- "Popular" means most likes
- home is the same for all users for now (later it may follow each user's interests)
- "Popular Artists" means artists whose songs have the most likes
- app does not count plays or get play numbers from Spotify / Apple Music
- app counts likes and "listened" marks itself

## songs

- user can see "All Songs"
- user can filter by "All Year" or a single year, from 2022 to this year
- "All Year" is the default
- user can sort by "Popularity", "Newest" or "Oldest"
- "Popularity" is the default
- user sees 12 songs first
- user sees 12 more songs when they scroll to the bottom
- user sees a spinning icon while more songs load
- filter and sort stay at the top when user scrolls
- user can click a song to open the song page
- user sees a message when no song matches the filter
- songs page has no genre filter for now

## song

- user can see picture, title, artist and release date
- user can click the artist name to open the artist page
- user can see the average rating out of 5 (1 decimal, e.g. 3.2)
- user can see the number of ratings
- user can click the number of ratings to jump to reviews
- user can click the heart to like the song
- user can click the heart again to unlike
- liked song shows in "Liked Songs"
- user can click the headphones to mark as listened
- user can click the headphones again to unmark
- listened song shows in "Listened Songs"
- user can click "Play" and choose Spotify or Apple Music
- user can click "Add to list" to add the song to a playlist
- user can click "Share" to copy the page link
- user sees "URL copied to clipboard" for 2 seconds
- user can see credits: photo, name and role
- roles are Composer, Arranger, Lyricist and Producer
- mixing and mastering engineers are not in the MVP
- one person can have more than one role
- user can scroll the credits left and right
- "Play" opens the song on Spotify or Apple Music, not inside PopCan
- "Play" opens that platform's search results when there is no direct song link
- app has no player bar
- user can click a person in the credits to open their artist page
- song page has no "Recording Note"
- the heart is called "like" everywhere

## song (reviews part)

- album page has the same reviews part
- user can see all public reviews
- each review shows photo, name, stars and text
- each review shows the number of likes
- user can click "more" to read a long review
- user can like a review
- user can unlike a review
- like count changes right away
- user can sort reviews by "Popularity" or "Newest"
- "Popularity" means most likes first
- user can give a star rating under "Your rating"
- user can rate in half stars, from 1 to 5
- user sees a star preview when mouse is on a star
- click on a star opens the write review panel with that rating
- user can click a reviewer to open their profile
- user sees a message when there are no reviews
- rating does not count until the user clicks "Publish"
- user can have only one review per song or album
- user can edit and delete their review
- user cannot reply to reviews for now
- user cannot report a review for now
- star rating of an "Only me" review does not count in the song or album rating

## album

- user can see picture, title, artist and release date
- user can see average rating and number of ratings
- user can like the album
- user can mark the album as listened
- user can click "Play" and choose Spotify or Apple Music
- user can click "Add to list"
- user can click "Share" to copy the page link
- user can see the track list with number and title
- user can click a track to open the song page
- user can like a track
- user can add a track to a playlist
- track buttons show when mouse is on the track
- user can also use track buttons on a touch screen
- user can read, write and like reviews (see "song (reviews part)")
- "Add to list" on an album adds all its tracks
- marking an album as listened does not mark its tracks
- "Play" opens that platform's search results when there is no direct album link
- album page has no credits for now (may be added later)

## artist

- user can see photo, name and short description
- user can click "Play", choose Spotify or Apple Music, and open the artist's page there
- "Play" opens that platform's search results when there is no direct artist link
- user can click "Share" to copy the page link
- user can see role buttons with song count (e.g. "Vocal · 24")
- roles can be Vocal, Composer, Lyricist, Producer, Arranger and Featuring
- user sees only the roles this artist has
- first 3 roles are on by default
- user can turn each role on or off
- user can turn on more than one role
- each role that is on shows a row of songs
- user can click "All" on the right of a role's title to see all its songs in a popup with a scroll bar
- user can close the popup with the cross at the top right
- "All" shows only when the songs do not fit in one row
- user can click a song to open the song page
- user can see a "Crossover with" row of related artists
- user can click a related artist to open their page
- user sees a message asking them to pick a role when all roles are off
- "Crossover with" shows artists who are on the same songs
- each related artist shows the number of songs they share with this artist (e.g. "3 works")
- user cannot follow an artist
- admin provides the artist description, and it is saved in the database

## playlists

- user can see "All Playlists"
- user can switch between card view and list view
- card view is the default
- user can filter by "All members" or "Following"
- user can sort by "Popularity", "Newest" or "Oldest"
- only public playlists show here
- each playlist shows name, creator and number of songs
- card view shows 3 songs at a time
- user can click arrows on a card to see more songs
- user can click a song on a card to open the song page
- user can click a playlist to open the playlist page
- user can save a playlist
- user can remove a saved playlist
- user cannot save their own playlist
- user can click "View Details" to open a side panel
- only the owner can edit a playlist
- "Following" shows playlists from people the user follows
- "Popularity" means most saves
- user's own playlists do not show here

## playlist

- user can see picture, name and description
- user can see "Play", but it does nothing in the MVP
- user can click "Save" (button then says "Saved")
- user can click "Saved" to remove it
- user can click "Share" to copy the page link
- user can see the song list with number, picture, title and artist
- user can click a song to open the song page
- user can like a song in the list
- user can add a song in the list to another playlist
- only the owner can open an "Only me" playlist
- page shows the creator and song count
- owner edits the playlist only in the panel that "Edit" opens in `profile/playlists`

## social

- user can see a list of what people did
- list shows "reviewed", "liked", "listened to", "started following" and "created"
- each item shows photo, name, action and time
- review item shows stars, song or album, and review text
- user can like a review in the list
- like and listen items show the song or album
- follow item shows the person who was followed
- user can click a name or photo to open the profile
- user can click a song or album to open its page
- newest item is at the top
- "Only me" reviews do not show
- blocked users do not show
- user sees a message when the list is empty
- list shows only what people the user follows did
- list loads more when the user scrolls to the bottom
- list shows "xxx created xxx playlist" when someone makes a playlist
- only people allowed to see a playlist see it in the list

## user

This is the public profile page of one user.

- user can see photo, name and short description
- user can see interest tags
- tags are hidden when there are none
- user can click "Follow" (button then says "Following")
- user can click "Following" to unfollow
- followed person gets a notification
- user does not see "Follow" on their own profile
- user can click "Share" to copy the profile link
- user can see "Listened" songs and albums
- user can see "Liked" songs and albums
- user can see "Reviewed" songs and albums with stars
- user can click a song or album to open its page
- user sees "Nothing here yet." when a row is empty
- person who cannot see a profile sees only the name, photo and description
- that person sees that the profile is private, and no interests, "Listened", "Liked" or "Reviewed"
- that person can still click "Follow"
- page shows follower and following numbers
- user can block only from the Community page, not from this page

## profile (all profile pages)

These are the signed-in user's own pages.

- only the owner can open these pages
- sidebar has "Explore" at the top
- user can click "Explore" to go to home
- sidebar has a "My Space" title over "Playlists", "Listened Songs", "Liked Songs", "Reviews" and "Community"
- sidebar has "Settings" below "My Space"
- user can click the "Add" button at the bottom right
- "Add" opens a different side panel on each page

## profile/playlists

- user can see "Created" and "Saved" tabs
- "Created" tab is the default
- "Created" shows playlists the user made
- "Saved" shows playlists the user saved from others
- user can switch between card view and list view
- user can sort by "Popularity", "Newest" or "Oldest"
- user sees "You haven't created any playlists yet." when empty
- user sees "You haven't saved any playlists yet." when empty
- user can click "Add" on their own playlist to add songs
- user can open the details panel on any playlist here
- the button says "Edit" in "Created", and "View Details" in "Saved"
- user can only edit playlists in "Created"
- user can rename their playlist
- user can change who can see their playlist
- user can delete their playlist
- app asks "are you sure?" before delete
- user can unsave a playlist on the "Saved" tab

### create playlist panel

- user can open it with the "Add" button
- user must enter a name
- user can enter a description (not required)
- description is max 250 letters
- user can see the letter count
- user can choose "Public", "My followers" or "Only me"
- playlists have no "Unlisted" choice for now
- "Public" is the default
- user can click "Create"
- new playlist shows in "Created"
- name is max 80 letters
- two playlists of one user can have the same name
- app makes the cover picture, and user cannot upload one in the MVP

### view details panel

- user can see playlist name and picture
- user can open or close the "Description" part
- user can open or close the "Songs" part
- "Songs" is open by default
- user can search songs in the playlist by title or artist
- user sees "No songs found." when nothing matches
- user can click a song to open the song page
- owner can edit the description (max 250 letters)
- owner can choose "Remove" to take a song out
- owner can click "Add songs" next to the "Songs" title
- owner can click the name at the top to change it
- name, description and who can see it save by themselves
- user sees that the description is saved
- owner can change the song order
- up and down arrows show when the mouse is on a song
- owner can also drag and drop songs
- owner can also change the song order on a touch screen
- owner can delete the playlist at the bottom right

### add songs panel

- user can see the playlist name and picture
- user can search songs by title or artist
- user can filter by "New songs" or "Popular songs"
- user sees both lists when no filter is on
- user can click "+" to add a song
- user can click again to remove it
- user sees "No songs found." when nothing matches
- search looks in all songs
- same song can be in a playlist only once

## profile/listened-songs

- user can see all songs and albums marked as listened
- user can filter by "All", "Songs" or "Albums"
- user can sort by "Popularity", "Newest" or "Oldest"
- user can click a song or album to open its page
- user sees "Songs you listen to will show up here." when empty
- user can click "Add" to open "Mark a song / album as listened"
- user can search songs and albums in that panel
- user can filter by "New songs" or "Popular songs"
- user can click the headphones to mark
- user can click again to unmark
- "Newest" means the date the user marked it as listened
- user marks songs as listened by hand only, and clicking "Play" does not mark them

## profile/liked-songs

- user can see all liked songs and albums
- user can filter by "All", "Songs" or "Albums"
- user can sort by "Popularity", "Newest" or "Oldest"
- user can click a song or album to open its page
- user sees "Songs you like will show up here." when empty
- user can click "Add" to open "Like a song / album"
- user can search songs and albums in that panel
- user can filter by "New songs" or "Popular songs"
- user can click the heart to like
- user can click again to unlike
- "Newest" means the date the user liked it

## profile/reviews

- user can see "Written", "Liked" and "Draft" tabs
- "Written" tab is the default
- "Written" shows reviews the user published
- "Liked" shows other people's reviews the user liked
- "Draft" shows reviews not published yet
- user can sort by "Popularity" or "Newest"
- each review shows number, picture, title, artist, text and stars
- each review shows "No likes yet", "1 like" or "5 likes"
- "Liked" tab shows who wrote each review
- user can click a review to open the song or album
- user can open a draft and keep writing
- user can delete a draft
- user sees "You haven't written any reviews yet." when empty
- user sees "You haven't liked any reviews yet." when empty
- user sees "You don't have any draft reviews yet." when empty
- user can click "Add" to choose a song or album
- user can search for the song or album
- user can click the pencil to start a review

### write review panel

- user can see the song picture and title
- user can rate with stars
- user can click "-" or "+" to change the rating by half a star
- rating is from 1 to 5
- user can type a review, max 2000 letters
- user can see the letter count
- user can make the text box bigger
- user can choose "Public", "My followers" or "Only me"
- "Public" is the default
- only the writer can see an "Only me" review
- user can click "Save as draft"
- "Save as draft" is off when there is nothing new to save
- user can click "Publish"
- "Save as draft" is off when there is no rating and no text
- "Publish" is off until there is both a rating and text
- only the writer can see a draft
- public review shows on the song or album page
- public review shows on the social page
- user can close the panel
- closing the panel with unsaved text saves it as a draft
- user has only one draft per song or album

## profile/community

- user can see "Following", "Followers" and "Blocked" tabs
- "Following" tab is the default
- each row shows number, photo and name
- user can click "Go to Profile" in "Following" and "Followers"
- user can click the menu and choose "Block user"
- blocked person moves to "Blocked"
- user can unblock a person
- user sees "You aren't following anyone yet." when empty
- user sees "You don't have any followers yet." when empty
- user sees "You haven't blocked anyone yet." when empty
- user can unfollow from the "Following" list
- user cannot remove a follower, but can block them
- follow works right away without approval
- block stops follow and notifications, but does not hide the profile in the MVP
- block removes the follow for both people

### follow a member panel

- user can open it with the "Add" button
- user can see suggested members
- user can search all members by name
- user can follow a member
- user can unfollow a member
- user sees "No members found." when nothing matches
- blocked users do not show
- suggested members rank higher when they share interests with the user, or are followed by people the user follows
- user sees search results instead of suggestions when they type a search word

## add to playlist menu

This menu opens from "Add to list" and from track buttons.

- user sees only their own playlists
- user can search their playlists
- user can tick a playlist to add the song
- user can untick to remove the song
- user can see a tick on playlists that already have the song
- user can click "New playlist" to make one
- name field is already filled with what the user typed in the search
- user sees "No playlists found" when nothing matches

## settings

- user can open settings from the account menu
- user can open settings from the profile sidebar
- settings opens as a popup
- popup has tabs "Profile", "Security and Sign-in", "Preference", "Privacy" and "Notification"
- user can close the popup with the cross at the top right
- changes save by themselves, with no "Save" button
- a choice, a picture or an interest saves at once
- typed text saves when the user leaves the field, presses Enter or closes the popup
- wrong text shows an error and is not saved
- user sees a message when save works or fails
- choice that could not be saved goes back to the saved one

### Profile tab

- user can click "Edit" next to the picture to open a picture popup
- user can upload a picture in the popup (image files only)
- user can see the new picture before saving
- user can click "Remove" in the popup to delete the picture
- user sees a default icon when there is no picture
- user can change their name
- name cannot be empty
- user can see their email but cannot change it in the MVP
- user can choose gender: "Female", "Male", "Custom" or "Prefer not to say"
- "Prefer not to say" is the default
- user can enter date of birth as DD/MM/YYYY
- date of birth must be a real date in the past
- user can write a description, max 250 letters
- user can see the letter count
- user can pick interests from a list
- list has Pop, Hip-Hop, R&B, Rock, Indie, Electronic, Jazz, Classical, Country and K-Pop
- user can search the list by typing
- list shows the word the user is typing as the last choice, after the default ones
- user can click that choice or press Enter to add it as a new interest
- same interest cannot be added twice
- user can remove an interest
- interests show on the user's profile
- user can click "Preview my profile" to see their public page
- picture is max 5MB
- user can move and resize a square with a circle in it to set what shows
- picture is bright inside the circle and dim outside it
- user can click "Confirm" to save the new picture
- user can click "Cancel" to drop the changes in the popup
- user can type their own text for "Custom" gender
- gender and date of birth are private
- user can pick max 10 interests in the MVP
- new interest shows on the user's public profile page
- new interest is not saved in the pick list, so user must type it again after removing it
- interests save when the user adds or removes one

### Security and Sign-in tab

- user with a password can click "Change password" to open a password popup
- user can enter current password, new password and new password again in the popup
- password changes only after the user clicks "Confirm"
- user can click "Cancel" to keep the old password
- current password must be correct
- the two new passwords must be the same
- user sees an error when something is wrong
- user without a password sees "Sign-in method: Sign in with Google" instead of password fields
- user without a password can create one to turn on email sign-in
- user with a password can turn on Google sign-in
- password is at least 12 characters (OWASP ASVS needs 8, NIST SP 800-63B asks for 15 without a second sign-in step)
- system allows passwords up to at least 64 characters
- password can use any characters and spaces, with no rules like "one capital letter"
- system rejects common and leaked passwords
- system limits repeated wrong password tries
- user can click a button to delete their account
- user sees a warning that a deleted account cannot be recovered, and must confirm
- deleting an account also deletes the user's reviews and playlists

### Preference tab

- user can choose "English" or "繁體中文"
- "English" is the default
- app text shows in the chosen language
- sign-in pages come in English and 繁體中文, and English is the default
- signed-out user can switch the language on the sign-in pages

### Privacy tab

- user can choose who sees their profile: "Public", "My followers" or "Only me"
- "Public" is the default
- user can see the current choice
- likes, listened marks and follows are seen only by people who can see the profile
- each playlist and review follows its own choice, not the profile choice
- profile, playlist and review use the same words: "Public", "My followers" and "Only me"
- "My followers" means people who follow the owner
- "Public" review or playlist still shows when the owner's profile is "Only me"
- clicking that owner's name opens their profile, which says it is private

### Notification tab

- user can turn notifications on or off
- notifications are on by default
