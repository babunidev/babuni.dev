/** The contact form in About (Babuni, 2026-12-14). Sends one message to the
 * site's own endpoint (deploy/contact), which e-mails it to Babuni. Nothing is
 * stored. Set PUBLIC_CONTACT_FORM=false to build without it (and without the
 * "Write to me" section) if the delivery service is ever taken down. */
export const contactFormEnabled=import.meta.env.PUBLIC_CONTACT_FORM!=='false';
const MESSAGES:Record<string,string>={
  sent:'Thank you, your message is on its way.',
  empty:'Please write a message first.',
  'too-long':'That message is too long; please keep it under 5,000 characters.',
  email:'That reply address does not look right. Leave it empty if you prefer.',
  rate:'Too many messages for now. Please try again in an hour.',
  delivery:'The message could not be delivered just now. Please try again later.',
};
export function renderContactForm():HTMLFormElement {
  const form=document.createElement('form');form.className='contact-form';form.noValidate=true;
  form.innerHTML=`<label for="contact-message">Your message</label>
<textarea id="contact-message" name="message" rows="6" maxlength="5000" required></textarea>
<label for="contact-email">Your e-mail address <span>(optional, only if you'd like an answer)</span></label>
<input id="contact-email" name="email" type="email" maxlength="254" autocomplete="email" />
<div class="contact-trap" aria-hidden="true"><label for="contact-website">Leave this empty</label><input id="contact-website" name="website" tabindex="-1" autocomplete="off" /></div>
<div class="contact-actions"><button type="submit" class="bloom-action">Send</button><p class="contact-status" role="status" aria-live="polite"></p></div>`;
  const status=form.querySelector<HTMLElement>('.contact-status')!;
  const button=form.querySelector<HTMLButtonElement>('button')!;
  const field=(name:string)=>form.querySelector<HTMLInputElement|HTMLTextAreaElement>(`[name="${name}"]`)!;
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    const message=field('message').value.trim();
    if(!message){status.textContent=MESSAGES.empty;field('message').focus();return;}
    button.disabled=true;status.textContent='Sending…';
    let result='delivery';
    try{
      const response=await fetch('/_contact/send',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({message,email:field('email').value.trim(),website:field('website').value})});
      result=((await response.json().catch(()=>({}))) as {result?:string}).result??'delivery';
      if(!response.ok&&result==='sent')result='delivery';
    }catch{}
    status.textContent=MESSAGES[result]??MESSAGES.delivery;
    if(result==='sent'){form.reset();form.classList.add('is-sent');}
    button.disabled=false;
  });
  return form;
}
/** Puts the form right after the "Write to me" section's text in About. */
export function placeContactForm(content:HTMLElement,enabled=contactFormEnabled):void {
  const heading=[...content.querySelectorAll('h2,h3')].find(h=>h.textContent?.trim()==='Write to me');
  if(!heading)return;
  const text:Element[]=[];
  for(let next=heading.nextElementSibling;next?.tagName==='P';next=next.nextElementSibling)text.push(next);
  // Without its delivery service the section would promise something that does not work.
  if(!enabled){heading.remove();text.forEach(p=>p.remove());return;}
  (text.at(-1)??heading).after(renderContactForm());
}
