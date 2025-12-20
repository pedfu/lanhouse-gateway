
    // --- INÍCIO DO CÓDIGO ---
    console.clear();
    console.log("%c 🕵️ PARSER CORRIGIDO ", "background: #00d2ff; color: #000; font-size: 16px; padding: 4px;");

    if (window.miroPasteListener) {
        window.removeEventListener('paste', window.miroPasteListener);
    }

    window.miroPasteListener = (e) => {
        e.preventDefault();
        console.log("Processando...");

        const htmlData = e.clipboardData.getData('text/html');
        
        if (!htmlData) {
            console.warn("Nada encontrado. Copie algo do Miro!");
            return;
        }

        // --- AQUI ESTAVA O ERRO ---
        // Estamos usando uma Regex para achar o comentário <!-- -->. [\s\S]*? significa "pegue qualquer caractere (incluindo quebra de linha) até fechar o comentário"
        const cleanHtml = htmlData.replace(/<!--[\s\S]*?-->/g, '');
        // --------------------------

        const parser = new DOMParser();
        const doc = parser.parseFromString(cleanHtml, 'text/html');
        console.log('doc', doc);
        const items = [];
        let idCounter = 1;

        const nodes = doc.querySelectorAll('div, li, span[data-meta], p');

        nodes.forEach(node => {
            const text = node.innerText.replace(/\s+/g, ' ').trim();
            console.log('text', text);
            if (!text || (node.children.length > 0 && node.tagName === 'DIV')) return;

            let type = 'text';
            if (node.tagName === 'LI' || node.getAttribute('data-list')) type = 'bullet-list';
            else if (node.querySelector('b, strong') || (node.style && parseInt(node.style.fontWeight) > 500)) type = 'title';

            const isDuplicate = items.some(existing => existing.content === text);

            if (!isDuplicate) {
                items.push({ id: idCounter++, type, content: text });
            }
        });

        if (items.length > 0) {
            console.table(items);
            console.log("JSON:", JSON.stringify(items, null, 2));
        } else {
            console.log("Nada encontrado.");
        }
    };

    window.addEventListener('paste', window.miroPasteListener);
    console.log("Pode dar Ctrl+V agora!");
