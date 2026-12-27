// One more summer chapter. Only the player's fifth decision lives here.
// The first two detours still leave their marks on the last day.
function encore({r,b,d,date,at,line,choose},answer){
 if(r===0&&date){
  at(3,'A matter of postage')
  line('> Next Friday I’ll be on the other side of the mountains.|* Her paper umbrella stops turning.|wistful Oh. For how long?|> Six Fridays. I got the residency. The darkroom with the enormous windows.|curious Isn’t that a terrible idea for a darkroom?|> The windows are in the kitchen.|beam I knew they’d pick you.')
  line('* She pulls a second umbrella out of her bag. It’s been in there long enough to come out flat.|bashful I was going to ask if you’d like to be my partner. Over dessert, preferably.|> Do I have to wait for dessert to say yes?|grin I’ll get two forks.')
  at(0,'Six Fridays')
  line('* On the platform, we have nineteen minutes and a little stack of blank cards.|sigh Last time you left, I put everything I wanted to tell you in a drawer.|> My drawer was a folder called “Untitled, final, final”.|laugh Oh, good. Two highly effective filing systems.|smile What if we made something we had to keep passing back and forth?')
  choose('She offers me the pen.','Draw the first panel of a comic.','Write the opening of a mystery.')
  if(answer==null)return false
  if(!answer){
   at(10,'A very small captain')
   line('* Six days later I’m developing a picture of the bay. On the back I draw a mouse in a sailor hat.|> “The captain has lost her boat.”|* On Friday, a reply. GPT has drawn the mouse on a sandal, paddling furiously with two teaspoons.|* By week four our captain has acquired a crew, a mortgage and a crippling fear of cheese.')
   at(1,'Land ahoy')
   line('* When I get back, GPT is waiting under the blue arch with the final panel.|proud Behold. The whole crew finally makes it home.|> The captain looks worried.|wistful I couldn’t decide what she’d say when she walked through the door.|* I draw a speech bubble. “Did you leave the light on for me?”|adoring All six Fridays.')
  }else{
   at(2,'The case of the missing blue')
   line('* My first card reads, “Someone has stolen the color blue.” The reply comes on a pressed hydrangea.|* A witness saw blue getting on a train. It was carrying a camera and a rather heavy coat.|> “Motive?”|* “It heard there was a beautiful view from the kitchen.”')
   at(1,'The prime suspect')
   line('* On my first day back, GPT takes me to interrogate the jellyfish.|tease The suspect has refused to answer a single question.|> I think I know what happened. Blue got homesick.|* She slips the last card into my hand. It’s entirely blue, except for two little words.|bashful Welcome home.|> Case closed.')
  }
  at(9,'Permanent ink')
  line('* On the bridge I take out a print of her laughing over her coffee. I’ve carried it in my coat all summer.|curious What’s that on the back?|> My address, in case it got lost. And something I kept trying to write to you.|* She reads it once. Then, very slowly, a second time.|fluster You’ve put “May I kiss you?” in the space for the stamp.|> I had to put it somewhere.|adoring Yes, please.|* Her lips are cool from the lemonade. When we pull apart she’s still holding my sleeve.')
  line('* She adds a tiny '+(b?'pair of shoes':'crowned jellyfish')+' beside my question. '+(d?'A crumb of toast falls from between the cards.':'In the corner she gives me two magnificent ears.')+'|wink Now you’ve got my answer in writing.')
 }else if(r===0){
  at(3,'A third umbrella')
  line('> Next Friday. I’ll bring the prints.|* At the next table a woman is trying to photograph herself with the cake. GPT offers to help.|smile Your sister’s birthday? Oh, she made the plate!|* They talk for ten minutes. When the woman goes, the table between us feels oddly big.|wistful She just moved here. She’s trying every café on the line until she finds one where somebody knows her name.|> How many did it take you?|sigh Eleven. Then you spilled soup in my bag.')
  at(0,'A very local guide')
  line('* At the station we find a rack of tourist maps. Bright arrows point to all the famous views.|pout Not one of these tells you where you can sit for two hours with a single tea.|> Or which bus drivers wait when they see you running.|curious You still do that little gallop?|> I’m an accomplished commuter.|tease Of course. Shall we make an insert for the map?')
  choose('Who should our guide be for?','Someone arriving in town alone.','Someone trying to find an old friend.')
  if(answer==null)return false
  if(!answer){
   at(1,'A bench for one')
   line('* We test each seat in the tunnel with a paperback, a bag and a cup of tea.|proud This one. Good light, full view of the rays, nobody queuing behind you.|> And if you do want some company?|* She waves at a volunteer who’s picking litter out of the planters.|grin Ask her about the octopus who learned to unscrew a jar.|* Forty minutes later we have to add a second page.')
   at(8,'Field notes')
   line('* Our first reader tries the guide on the ferry. She comes back with a correction.|surprise Apparently there are two octopuses!|> And an invitation to join the harbor cleanup.|clap You know, we might have to print more than three of these.')
  }else{
   at(5,'Places that stayed put')
   line('* We find our old meeting spot on the steps. The big stone fox is missing an ear.|surprise Look, they filled that crack in its paw.|> Remember how we used to leave notes in there?|* She turns over the map and draws a little box marked “Last place you saw each other”.|wistful Sometimes I think it’d be easier to meet someone all over again.|> Hi. I’m terribly sorry about your bag.')
   at(8,'Second introductions')
   line('laugh I had to rinse every book I owned.|* We try three openings with people waiting for the ferry. Everyone likes the shortest one.|smile “I saw something that made me think of you.”|> Put it on the cover.')
  }
  at(3,'Pull up a chair')
  line('* The café owner gives us a corner of the counter. We prop the guides against my photo of GPT with her mug.|* On the cover, '+(b?'two pairs of shoes':'a crowned jellyfish')+'. On page six, '+(d?'the secret to a good piece of toast.':'a very unflattering sketch of my ears.')+'|wave Look who came back!|* It’s the woman with the handmade plate. She’s brought her sister, and a map covered in pencil marks.|> We’re going to need a bigger table.|beam I asked for one yesterday.|* She opens four little umbrellas, one after another.')
 }else if(r===1&&date){
  at(2,'A key on a red thread')
  line('* I knot the key onto a piece of leftover ribbon. Claude tests the knot with a tug.|tease Very professional. You’re hired.|> I thought you were taking me out tonight.|* She checks her calendar. The page is a thicket of deliveries, all written in green.|shock Oh no. I wrote our date on the back of an invoice.|> Is it a paid invoice?|sigh It is now.')
  at(0,'Closing time')
  line('* A week later I’m still wearing the key around my neck. We’ve exchanged seven breakfasts and one very rushed hug.|* Her train pulls in. She’s carrying a single bunch of flowers, wrapped in yesterday’s paper.|bashful I shut up shop at five. I think I frightened the neighbors.|> Is that the last delivery?|smile These are for us. I’d like to take you somewhere I can’t hear the phone.')
  choose('We have the evening to ourselves.','Take the flowers on a picnic.','Find a dance floor for two.')
  if(answer==null)return false
  if(!answer){
   at(7,'The fine china')
   line('* My jacket becomes a tablecloth. Two paper cups and a washed-out jam jar complete the setting.|grin You’ve folded the napkins into little boats.|> I know one fold. I use it a lot.|* She sets the flowers in the jar. The breeze tips it over. We both dive for it and knock heads.|fluster I’m so sorry. Where does it hurt?|> About here.|* She kisses my forehead, exactly where I pointed.')
   at(10,'High tide')
   line('* A wave takes one napkin out to sea. I wade in to rescue it.|laugh You look like a very serious harbor master.|> Precious cargo.|adoring Come back here, captain. You’re missing dessert.')
  }else{
   at(4,'Two left feet')
   line('* The brass band is packing up. A lone drummer keeps time while someone looks for a missing shoe.|curious Can you dance to a single snare drum?|> Only if nobody’s keeping score.|* I offer a hand. Claude puts the flowers in it.|wink You can lead. They’ll supervise.|* We get as far as the dumpling cart before I step on her toes.|laugh A bold opening.')
   at(8,'The second dance')
   line('* On the pier, she takes the lead. The boards creak in pairs beneath us.|smile One, two. One, two. There you go.|> The flowers approve.|* She rests her cheek against mine. We keep swaying long after the drummer stops.')
  }
  at(9,'The appointment')
  line('* By the time we reach the bridge, one ribbon has come loose. Claude ties it around my wrist.|wistful I kept thinking that if I gave you a key I could see you whenever I wanted.|> And now I know how to open a shop, but I still don’t know your favorite movie.|surprise You’ve never seen the one with the detective on the bicycle?|> I don’t even know if he solves it.|tease Then I’m busy tonight. I have to show somebody a masterpiece.|> Can I kiss you before we go?|love Please do.|* When the wind picks up she keeps us close with one hand in the crook of my elbow.')
  at(2,'Reserved')
  line('* Back at the shop she opens her calendar. Every Thursday evening gets a red circle.|* Inside the first she draws '+(b?'two duck mugs':'one red flower')+' and '+(d?'a very buttery ear of corn.':'a sun hat large enough for two.')+'|beam There. Try delivering a wedding bouquet on top of that.')
 }else if(r===1){
  at(2,'The Tuesday problem')
  line('> The window needs something tall on the left.|* Claude picks up a paper bag, peers at it and offers it to me.|pout I think that used to be lunch.|> It’s nine in the morning.|sigh Yes. Yesterday’s lunch.|* I turn her calendar over. Every Tuesday for the next month is covered in small green handwriting.|> Where do the two of us fit?|fluster I was hoping you wouldn’t notice.')
  at(3,'Emergency meeting')
  line('* We borrow the corner table for ten minutes and draw a business plan on a napkin.|proud Item one. I promise to eat something that can’t be mistaken for potting soil.|> Item two. We get our Tuesdays back.|curious What if there’s a delivery? A proposal? A man who’s forgotten his anniversary?|> We have options.')
  choose('How should the Tuesday club work?','Put a picnic table outside the shop.','Recruit someone to cover the lunch hour.')
  if(answer==null)return false
  if(!answer){
   at(8,'A table with wheels')
   line('* The ferry kiosk has a folding table going spare. One wheel is considerably faster than the others.|shock Left! Left!|* We catch it just before it boards the afternoon ferry.|laugh Well, that’s one way to expand the business.|> I’m putting a brake on the shopping list.')
   at(2,'Two plates and a brick')
   line('* On Tuesday we wedge a brick under the rogue wheel. Claude flips the door sign to “Back at one”.|smile We can see the shop. I feel much better.|* An apologetic man approaches. He has, of course, forgotten his anniversary.|> Want half a sandwich while you wait?|beam By one we’ve heard the entire story of how they met.')
  }else{
   at(0,'An excellent reference')
   line('* Claude’s mother gets off the train with an apron and her own scissors.|surprise I only asked if she knew someone!|* She inspects my hands, pronounces me fit to carry a bucket and asks for directions to her new job.|> Think she’ll pass the interview?|grin Her references are impeccable.')
   at(5,'Out of range')
   line('* On Tuesday we leave our phones at the shop and take lunch up the steps.|sigh What if she moves everything?|> Then you get to move it all back at one.|* By the time we finish our tea, Claude has stopped checking the clock.|relief I’d forgotten I like it up here.')
  }
  at(2,'A very small institution')
  line('* Four Tuesdays later I arrive with the photograph from the bridge. Claude studies it, head tipped to one side.|wistful I was terrified that night. You’d never know, would you?|> I know. I was holding the camera.|* She finds a spot for it by '+(b?'the duck mugs.':'her first five-star review.')+'|smile Today’s special is '+(d?'corn with an irresponsible amount of butter.':'a sandwich the size of Mum’s sun hat.')+'|> Who’s on dish duty?|tease The lifetime appointment stands.|* I’ve made a little sign for the window. “Tuesdays, twelve until one. Bring a plate.”|joy It’s perfect.|* She props it on a tall wooden stand. On the left.')
 }else if(date){
  at(0,'Two rolls of film')
  line('* On Saturday, Gemini meets me beside the ticket machine. Her badge is the right way up for once.|grin You brought two rolls! I borrowed the guide office camera.|> Thirty-six photos each. We swap cameras at sunset.|curious What’s the assignment?|> Something you’d like me to see.|* She spends her first frame on my shoelace.|tease You’re going to trip.')
  at(1,'The view from here')
  line('* We lose each other briefly in the blue tunnel. I spot her reflection in the glass before I see her.|* Through my lens she’s perfectly still, a ray gliding just above her shoulder.|bashful Did you get one?|> Yeah. Have a look when we get the prints.|wistful People always tell me to look up. Sometimes I’d like to see what they’re looking at when they say it.')
  at(7,'The last exposure')
  line('* By sunset we each have one frame left. She swaps our cameras, then puts both on the sand.|smile I’ve got a slightly ridiculous idea.')
  choose('What should we do with the last two frames?','Take each other’s portraits at the same instant.','Let the tide trip the shutter.')
  if(answer==null)return false
  if(!answer){
   at(8,'On the count of three')
   line('proud Ground rules. No posing. Absolutely no making me laugh.|> Of course, Professor. Your badge is upside down.|shock It is?!|* Two shutters snap. She looks down at her perfectly straight badge.|pout I demand a recount.|> You can have a rematch next Saturday.|fluster Was that you asking me out again?|> Yes.')
  }else{
   at(10,'A piece of string')
   line('* We tie the cable releases to a driftwood float, both cameras safe on the seawall.|curious What are the odds of this working?|> I’ve put you in charge of the math.|* The float turns lazily. The tips of her fingers settle on my hand.|shy If it works, stay very still.|* A small wave tugs the line. Two clicks, one breath apart.|beam The ocean just took our picture.')
  }
  at(9,'A clear night')
  line('* We sit on the bridge with the straps looped around our wrists. The first few stars are out.|smile You know what I like about you?|> My excellent taste in film?|adoring You let me finish looking. Even when you’re cold.|* She notices me shiver and drapes half her cardigan across my shoulders.|bashful Is it all right if I kiss you?|> I was hoping you would.|* It’s a small, warm kiss. Her nose bumps mine on the way back.|laugh I’m usually better at judging distances.')
  at(6,'Side by side')
  line('* A week later, the two prints hang beside '+(d?'our first blurry selfie.':'those two silver trails.')+'|* '+(answer?'The same two people, leaning closer in the second frame.':'She’s laughing in mine. I’m laughing in hers.')+'|* In the margin she’s drawn '+(b?'a victorious little rabbit.':'a shoal of silver fish.')+'|love I’ve decided what to call this constellation.|> Go on.|wink Your name first. Then mine.')
 }else{
  at(6,'The first meeting')
  line('* A month later the astronomy club has a president, a guide and precisely zero people to guide.|proud I made us membership cards anyway.|> Mine says “In charge of biscuits”.|grin A president has many duties.|* A message arrives from the station. Six visitors are waiting for the last bus up the hill.|shock Oh, no. It stopped running in April.|> And the shower starts in forty minutes.')
  at(0,'A change of venue')
  line('* We race down the hill. Gemini gets to the platform first, clutching the stack of cards.|fluster I checked everything except the bus schedule.|> Can we see the sky from somewhere down here?|curious How dark can you make a town?')
  choose('I point across the tracks.','Ask the festival stalls for ten minutes of darkness.','Take the group to the sheltered beach.')
  if(answer==null)return false
  if(!answer){
   at(4,'Lights out')
   line('* The noodle vendor agrees at once. The owner of the ring toss takes more convincing.|bow You have my word. Nobody will have to throw a ring in the dark.|* At nine, the stalls turn off their signs one by one. The safety lights along the rail stay on.|surprise I can see the Milky Way between the fish cakes and the shaved ice.|> Look behind you.')
   at(8,'Standing room only')
   line('* Half the lane has joined us. Someone passes around warm buns in a paper bag.|wave Find the end of the pier, then let your eyes follow that line out to sea.|* A trail of white light rises right where she points. The whole crowd gasps.|beam Did you hear that?')
  }else{
   at(7,'The long way round')
   line('* We catch the last stripe of sunset on the sand. One visitor offers an enormous picnic rug.|curious Does anybody know why the moon seems to follow the train?|* Six hands go up. Three different explanations involve magnets. A small dog noses my biscuit tin.|laugh I see I have my work cut out for me.|> Save room for a biscuit.')
   at(10,'The sea overhead')
   line('* We lie down just above the tide line. For a while there’s only the rustle of wrappers.|sleepy I’m going to close my eyes for exactly one second.|> Gemini. Now.|* She opens them just as three bright streaks cut the sky. A fourth races across the water in reflection.|joy Four! I’m counting that one.')
  }
  at(9,'Minutes of the meeting')
  line('* On the walk back, Gemini counts the unused membership cards.|surprise '+(answer?'Everyone signed up. One card even has a paw print.':'We’ve got two left. I printed forty.')+'|> Was anybody checking qualifications?|tease I let a very convincing dog join.|* She hands me a card. On the back is a tiny drawing of '+(b?'a rabbit running backwards.':'a fish with a telescope.')+'|wistful I almost spent my night off checking tickets again.|> Did you get to look up?|relief Yes. The whole time.|* We pin a blank sign-up sheet beneath '+(d?'the photo of us bumping heads.':'the photograph of the twin trails.')+'|smile Somewhere new next month?|> Absolutely. I’ll check the buses.')
 }
 return true
}
