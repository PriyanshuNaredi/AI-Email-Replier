console.log('Test');

function findComposeToolbar() {

    const selectors = ['.aDh', '.btC', '[role="dialog"]', '.gU.Up'];

    for (const selector of selectors) {
        const content = document.querySelector(selector);
        if (content) {
            // return the element (not innerText) so we can append the button
            return content;
        }
        // <-- removed the premature `return 'null';` so loop can try all selectors
    }

    // fallback: try combined selector (if any of above didn't match individually)
    return document.querySelector(selectors.join(', '));
}

function createAIButton() {
    const button = document.createElement('div');
    button.className = 'T-I J-J5-Ji aoO v7 T-I-atl L3';
    button.style.marginRight = '8px';
    button.innerHTML = 'AI Reply';
    button.setAttribute('role', 'button');
    button.setAttribute('data-tooltip', 'Generate AI Reply');

    return button;
}

function getEmailContent() {

    // fixed selectors (added missing dot for gmail_quote and fixed malformed role selector)
    const selectors = ['.h7', '.a3s.aiL', '.gmail_quote', '[role="presentation"]'];

    for (const selector of selectors) {
        const element = document.querySelector(selector);
        if (element) {
            // return the message text
            return element.innerText.trim();
        }
        // <-- removed the incorrect `if (toolbar) { return toolbar; }` and `return null` inside loop
    }

    return null;
}

function injectButton() {
    const existingButton = document.querySelector('.email-replier-button');
    if (existingButton) existingButton.remove();

    const toolbar = findComposeToolbar();

    if (!toolbar) {
        console.log("Toolbar Not found");
        return;
    }

    console.log("Tool bar found");

    const button = createAIButton();

    button.classList.add('email-replier-button', 'email', 'button');

    button.addEventListener('click', async () => {
        try {
            button.innerHTML = 'Generating...';
            button.disabled = true;
            const emailContent = getEmailContent();
            const response = await fetch('http://localhost:8080/api/email/generate',{
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    emailContent: emailContent,
                    tone: "professional"
                })
            });
            if(!response.ok) {
                throw new Error('API response was not ok');
            }
            const generatedReply = await response.text();
            const composeBox = document.querySelector('[role="textbox"][g_editable="true"]');
            if (composeBox) {
                composeBox.focus();
                // execCommand is a document-level API; call it on document to insert text into the focused compose box
                document.execCommand('insertText', false, generatedReply);
            } else {
                console.error('Compose box not found');
            }
        } catch (error) {
            console.error('Error generating AI reply:', error);
        } finally {
            button.innerHTML = 'AI Reply';
            button.disabled = false;
        }
    });

    // append the button to the toolbar so it becomes visible
    toolbar.appendChild(button);

}

const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
        const addedNodes = Array.from(mutation.addedNodes);
        const hasComposeElements = addedNodes.some(node =>
            node.nodeType === Node.ELEMENT_NODE &&
            (node.matches('.aDh, .btC, [role="dialog"]') || node.querySelector('.aDh, .btC, [role="dialog"]'))
        );
        if (hasComposeElements) {
            console.log('Compose window detected');
            setTimeout(injectButton, 500);
        }
    }
});

observer.observe(document.body, { childList: true, subtree: true });
