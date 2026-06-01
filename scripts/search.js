var sticker  = document.getElementById('search-sticker');
var panel    = document.getElementById('search-panel');
var input    = document.getElementById('search-input');
var counter  = document.getElementById('search-counter');
var btnPrev  = document.getElementById('search-prev');
var btnNext  = document.getElementById('search-next');
var btnClose = document.getElementById('search-close');

var marks   = [];
var current = -1;
var timer;

sticker.addEventListener('click', function ()
{
    var isOpen = panel.classList.toggle('open');

    sticker.classList.toggle('active', isOpen);

    switch (isOpen)
    {
        case true:
            input.focus();
            break;

        case false:
            clearSearch();
            break;
    }
});

btnClose.addEventListener('click', function ()
{
    panel.classList.remove('open');
    sticker.classList.remove('active');
    clearSearch();
});

input.addEventListener('input', function ()
{
    clearTimeout(timer);
    timer = setTimeout(function () { highlight(input.value); }, 150);
});

btnNext.addEventListener('click', goNext);
btnPrev.addEventListener('click', goPrev);

// При смене хэша (открытие/закрытие карточки) — сбрасываем старые метки
window.addEventListener('hashchange', function ()
{
    clearSearch();
});

// Возвращает текущую область поиска:
// если открыта карточка планеты — ищем в ней, иначе в #page-content
function getTarget()
{
    var hash = window.location.hash;

    if (hash.indexOf('detail') !== -1)
    {
        return document.querySelector(hash);
    }

    return document.getElementById('page-content');
}

function highlight(query)
{
    removeMarks();

    marks   = [];
    current = -1;

    if (query.trim() === '')
    {
        updateUI();
        return;
    }

    var queryLow = query.toLowerCase();
    var target   = getTarget();

    walk(target);

    marks = Array.from(target.querySelectorAll('mark.hit'));

    switch (marks.length > 0)
    {
        case true:
            current = 0;
            activate();
            break;
    }

    updateUI();

    function walk(node)
    {
        switch (node.nodeType)
        {
            case Node.TEXT_NODE:

                var text    = node.textContent;
                var textLow = text.toLowerCase();
                var pos     = textLow.indexOf(queryLow);

                if (pos !== -1)
                {
                    var span      = document.createElement('span');
                    span.className = 'search-span';

                    var result    = '';
                    var lastIndex = 0;

                    while (pos !== -1)
                    {
                        result += text.slice(lastIndex, pos);
                        result += '<mark class="hit">' + text.slice(pos, pos + queryLow.length) + '</mark>';

                        lastIndex = pos + queryLow.length;
                        pos = textLow.indexOf(queryLow, lastIndex);
                    }

                    result += text.slice(lastIndex);

                    span.innerHTML = result;
                    node.parentNode.replaceChild(span, node);
                }

                break;

            case Node.ELEMENT_NODE:

                if (node.nodeName !== 'SCRIPT' && node.nodeName !== 'STYLE')
                {
                    Array.from(node.childNodes).forEach(walk);
                }

                break;
        }
    }
}

function removeMarks()
{
    // Ищем по всему документу — метки могли остаться в любой области
    document.querySelectorAll('span.search-span').forEach(function (span)
    {
        span.replaceWith(document.createTextNode(span.textContent));
    });

    document.body.normalize();
}

function activate()
{
    marks.forEach(function (mark, index)
    {
        mark.classList.toggle('active', index === current);
    });

    switch (marks[current] !== undefined)
    {
        case true:
            marks[current].scrollIntoView({ block: 'center', behavior: 'smooth' });
            break;
    }
}

function updateUI()
{
    if (input.value === '')
    {
        counter.textContent = '';
        input.classList.remove('not-found');
        btnPrev.disabled = btnNext.disabled = true;
        return;
    }

    if (marks.length === 0)
    {
        counter.textContent = '0 / 0';
        input.classList.add('not-found');
        btnPrev.disabled = btnNext.disabled = true;
        return;
    }

    counter.textContent = (current + 1) + ' / ' + marks.length;
    input.classList.remove('not-found');
    btnPrev.disabled = btnNext.disabled = false;
}

function goNext()
{
    if (!marks.length) { return; }

    current = (current + 1) % marks.length;
    activate();
    updateUI();
}

function goPrev()
{
    if (!marks.length) { return; }

    current = (current - 1 + marks.length) % marks.length;
    activate();
    updateUI();
}

function clearSearch()
{
    removeMarks();

    marks   = [];
    current = -1;

    input.value = '';
    updateUI();
}
