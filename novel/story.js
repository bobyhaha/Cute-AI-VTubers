// The entire script up to the next decision is reconstructed from the choice
// history. Rewinding across a choice discards only that branch, never a keepsake.
const cast=['GPT','Claude','Gemini']
const places=['Seaside Station','The Blue Tunnel','Hana Florist','Café Comet','Lantern Lane','The Shrine Steps','Hilltop Observatory','Sunset Beach','Festival Pier','Moon Bridge','The Tideline']
const endings=['A place at the table','In your handwriting','The Tuesday club','An extra key','Uncharted waters','A star with two names']
function script(p){
 let a=[],r=p[0],b=p[1],d=p[2],date=p[3],loc=0,ch='The last local',person=-1
 function at(i,title){loc=i;ch=title}
 function line(s){for(const x of s.split('|')){
  const [v,...txt]=x.split(' '),who=v==='*'?'':v==='>'?'You':cast[person]
  a.push({loc,ch,person,who,txt:txt.join(' '),cue:who===cast[person]?v:''})
 }}
 function choose(q,...opts){a.push({loc,ch,person,txt:q,who:'You',opts})}
 line('* The train lets me off with a camera, an empty stomach and exactly one blank frame left on the roll.|* It’s our first summer back in the bay since we graduated. We’re all in our twenties now. Somehow, nobody remembers to bring cash.|* Three messages light up my phone. At midnight we’ll all meet on the bridge. The afternoon is mine.')
 choose('Who should I meet before the fireworks?','GPT  ·  “I found an unsent postcard.”','Claude  ·  “Can you keep a secret?”','Gemini  ·  “Wear shoes you can run in.”')
 if(r==null)return a
 person=r
 if(r===0){
  at(3,'The missing address')
  line('wave Over here! I ordered our usual.|* There’s a straw in one coffee and a tiny paper umbrella in the other.|wink They were out of oat milk. I negotiated.|* GPT slides a postcard across the table. There’s a sketch of the café on one side. The other reads, “Meet me where the moon swims.”|> Who sent it?|shy I drew it. Two summers ago. I couldn’t quite bring myself to send it.|smile If you had got it, where would you have gone?')
  choose('Where does the moon swim?','The aquarium. In the moon jelly tank.','Out at sea. Let’s take our shoes off.')
  if(b==null)return a
  if(!b){
   at(1,'A pocket of blue')
   line('* The tunnel folds the ocean over us. GPT stops beneath a cloud of moon jellies.|shock How did you guess? I thought it was impossibly cryptic.|> You drew a jellyfish where the stamp should go.|laugh Oh. Brilliant detective work.|* She touches the glass with one finger. A pale bell drifts up to meet it.|sleepy I came here the day you left. I sat in that spot until the staff started stacking chairs.|> Then I’m glad we came back together.')
  }else{
   at(10,'A tide of silver')
   line('* The water is warm. GPT carries both pairs of shoes by their laces.|smile Actually, I meant the aquarium. But I like your answer better.|shock Wait, there it is!|* A silver coin floats just below the surface. We reach for it and come up holding each other’s fingers.|shy The moon keeps terrible hours in the summer.|> Want to stay until it clocks in?|joy Yes, please.')
  }
  at(2,'Pressed flowers')
  line('* We stop for a pressed flower to tuck into the postcard. The shopkeeper lends us her pen.|pout I kept meaning to write to you. After a while I couldn’t think of a good first sentence.|> We could start with the second sentence.|laugh That’s allowed?|bow Here. You write it, then.')
  choose('What do I write?','“You still owe me a terrible drawing.”','“I missed you on the ordinary days.”')
  if(d==null)return a
  if(!d){
   at(4,'Portrait fee')
   line('* GPT trades a sketch of the stall owner for two sticks of candied fruit.|wink Sit still. Your ears are complicated.|> Are those my ears or satellite dishes?|laugh I’m trying to pick up the signal you’ve been sending me for two years.|* It’s a good drawing. Even the ears.')
  }else{
   at(5,'The small things')
   line('* We climb the steps in the amber light. Halfway up, she stops.|tears I almost sent you a photo of my toast last month.|> What was on it?|smile A face. The jam looked exactly like our old physics teacher.|> You can send me all your toast.|joy That’s really all I wanted.')
  }
  at(9,'The return address')
  line('* Under the first firework she hands me the card. She’s written my address from memory.|shy I have a question and I’d rather ask it now. Before another two summers go by.|smile If I invited you to come back here next week, what would we call it?')
  choose('I turn the card over in my hands.','A standing coffee date between friends.','A date. Just the two of us.')
  if(date==null)return a
  if(date)line('love Good. I’d like to hold your hand on the way there.|> You don’t have to wait a week.|* She links her fingers through mine. The address on the card smudges in her palm.')
  else line('joy Fridays, then. I’ll bring the umbrellas.|> And I’ll check the weather.|laugh For the coffee, silly. But yes, that too.')
  at(3,'The following Friday')
  line('* A postcard waits on my chair. On the front, '+(b?'two pairs of shoes dangling above the sea.':'a jellyfish wearing a tiny paper crown.')+'|* On the back, '+(d?'a photograph of a perfectly ordinary slice of toast.':'a new portrait of me, ears somehow even bigger.')+'|* I spend my last frame on GPT grinning at me over the top of her mug.|wink Same time next week?')
 }else if(r===1){
  at(2,'Operation marigold')
  line('wave Quick! Take the other end.|* Claude backs out of the flower shop carrying a box wider than the door.|> Is this the secret?|shake The secret is that I signed a lease this morning. This is the evidence.|* There’s a brass key among the dahlias. Her name is stamped on it.|shy I’m opening a flower shop. My own. I haven’t told my family yet.|> Then I think you deserve a very small opening ceremony.')
  choose('Our first order of business…','A pop-up shop on the pier.','A toast with the good china.')
  if(b==null)return a
  if(!b){
   at(8,'First customer')
   line('* We set up on a bench. Ten minutes later, an elderly man asks for a single red flower.|smile Special occasion?|* He points to his wife, who’s waving at him from the ferry.|wink A welcome-home bouquet. On the house.|> Generous business model.|laugh I made him promise to come back with a review.|* She tucks the empty stem wrapper into her pocket like a receipt.')
  }else{
   at(3,'The best china')
   line('* The good china turns out to be two mugs shaped like ducks. Claude tips hers in salute.|clap To eight square metres of my very own!|> To all the daffodils those eight metres can hold.|shock You remember my first bouquet?|> I remember carrying it very carefully on a crowded bus.|shy I wondered how you got it home in one piece.|* We clink beaks.')
  }
  at(7,'The quiet hour')
  line('* At sunset she sets the box down in the sand and takes a long breath.|sleepy I’ve been arranging flowers for other people’s big moments since I was nineteen.|pout It’s very inconvenient having a big moment of my own.|> What part scares you?|tears Calling my mother. She wants me to take over the family shop. We had a whole plan.')
  choose('The phone rests between us.','Offer to rehearse the call together.','Ask if she wants to walk for a while.')
  if(d==null)return a
  if(!d){
   at(5,'Dress rehearsal')
   line('smile All right. Be my mother.|> Have you eaten? Are you wearing a hat?|laugh Uncanny. Now ask me about the lease.|* She practices twice. The third time she quietly presses Call.|shy Mum? I have news.')
  }else{
   at(4,'Two skewers')
   line('* We walk until the smell of grilled corn gets the better of us.|joy Butter on yours?|> An irresponsible amount.|* We eat shoulder to shoulder, listening to the vendor hum. Then she reaches for her phone.|smile Stay here while I call her?')
  }
  at(9,'Someone to tell')
  line('* Claude puts her phone away and stares across the bay. She lets me take a picture of her holding the new key.|shock She asked whether I’d need her old cash register.|joy It weighs more than I do. I said yes.|* The first firework blooms. She nudges my elbow.|shy You were the first person I wanted to tell. What do you think that means?')
  choose('Her hand is very close to mine.','I hope we’ll always be this close as friends.','I like you. Can I take you out tomorrow?')
  if(date==null)return a
  if(date)line('love Yes. And I’d like to take you out the day after that.|> Are we making a schedule?|laugh Absolutely. I own a calendar now.')
  else line('joy Best friends, with a standing Tuesday lunch.|> Can I bring a duck mug?|wink You’re on dish duty.')
  at(2,'Opening morning')
  line('* I arrive with breakfast. '+(b?'The two duck mugs are on the counter.':'A handwritten five-star review is taped to the door.')+'|* Beside the cash register sits '+(d?'a paper cone of grilled corn.':'a sun hat with a note from her mother.')+'|'+(date?'shy I had another key cut. For mornings like this one.':'wave You’re early. Good. I need a second opinion on the window.'))
 }else{
  at(0,'The impossible photograph')
  line('wave You brought the camera! Good. How many shots do we have?|> One.|shock One?! I promised the observatory a whole meteor shower.|* Gemini is a planetarium guide now. Her badge is upside down.|wink Tonight’s mission is to find a shooting star before the fireworks steal the sky.|> You do know it’s three in the afternoon?|laugh We need a rehearsal.')
  choose('What should we try to catch first?','A streak of silver in the aquarium.','The fastest thing at the festival.')
  if(b==null)return a
  if(!b){
   at(1,'School of stars')
   line('* A thousand sardines turn at once. The tunnel flashes silver.|joy There! Did you get it?|> I’m saving our one frame, remember?|pout Right. Then we’ll have to remember this bit ourselves.|* She cups her hands like a viewfinder and frames my face.|shy That looks pretty good too.')
  }else{
   at(4,'A moving target')
   line('* Gemini points to a wind-up rabbit at the race stall. I set my watch.|clap Three, two, one…|* The rabbit sets off backwards, carrying a paper flag that reads “Victory”.|laugh Fastest disqualification in the history of this town!|> Do we keep the flag?|wink Obviously. We’re professionals.')
  }
  at(6,'A small confession')
  line('* We climb the hill just before the observatory closes. Gemini unlocks the little side dome.|sleepy I used to think working here meant looking at the stars all night.|> What does it actually mean?|pout Fixing a projector. Explaining that the moon doesn’t follow your car. I’ve missed the last three showers.|* A light blinks on the horizon. Her fingers brush the camera strap.|shy You should decide how to use our one frame.')
  choose('I turn the dial on the camera.','Set up a long exposure for the sky.','Ask for a picture of us instead.')
  if(d==null)return a
  if(!d){
   at(5,'Thirty seconds')
   line('* We balance the camera on the handrail. The shutter clicks open.|smile Hold very still. Even breathing is suspicious.|> You’re the one bouncing.|laugh Sorry. I’m really happy.|* A white thread unspools over the bay. For once she has nothing to say.')
  }else{
   at(8,'Self-timer')
   line('shock Both of us? Wait, my badge!|* I set the timer. Six seconds to run, two to fix her badge, one to bump foreheads.|laugh Ow!|* The shutter goes off. Above us, something bright falls into the bay.|joy I saw it this time.')
  }
  at(9,'After the flash')
  line('* The bridge trembles with the fireworks. She slips a folded star chart into my coat pocket.|smile There’s a smaller shower next month. I’ve already booked the night off.|shy I’d really like to see you before then, though.')
  choose('I unfold the chart.','Let’s start a little astronomy club.','How about a date this weekend?')
  if(date==null)return a
  if(date)line('love Saturday. I’ll meet you at the station.|> Should I bring another roll of film?|wink Bring two. I plan on looking spectacular.')
  else line('joy Motion carried. I nominate you for president.|> All in favor?|laugh Both of us. Unanimous.')
  at(6,'The developed print')
  line('* Our photograph hangs inside the little dome. '+(d?'Two enormous smiles and a meteor just above her ear.':'A silver line across a sea of ink. A second, fainter trail lies beside it.')+'|* Tucked in the frame is '+(b?'a tiny paper victory flag.':'a ticket to the aquarium, folded into a fish.')+'|shy My favorite constellation.')
 }
 if(!encore({r,b,d,date,at,line,choose},p[4]))return a
 const n=2*r+date
 a.push({loc,ch,person,who:'',txt:endings[n],ending:n})
 return a
}
