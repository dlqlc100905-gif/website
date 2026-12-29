// script.js
const form = document.querySelector('#form');
const input = document.querySelector('#url');
const button = form.querySelector('button');
const statusText = document.querySelector('#status');
const list = document.querySelector('#list');

// "github.com"처럼 입력해도 https://를 붙여 줌
function normalizeUrl(value) {
  const text = value.trim();
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    return url.hostname.includes('.') ? url.href : null;
  } catch {
    return null;
  }
}

// Microlink API로 제목, 설명, 이미지, 스크린샷 가져오기
async function fetchPreview(url) {
  const api = `https://api.microlink.io/?url=${encodeURIComponent(url)}&screenshot=true`;
  const res = await fetch(api);
  if (res.status === 429) throw new Error('무료 요청 한도를 넘었어요. 나중에 다시 시도해 주세요.');
  if (!res.ok) throw new Error('미리보기를 가져오지 못했어요.');
  return (await res.json()).data;
}

function el(tag, text) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  return node;
}

function addCard(url, data = {}) {
  const card = el('article');
  card.className = 'card';

  const imageUrl = data.image?.url || data.screenshot?.url;
  if (imageUrl) {
    const img = el('img');
    img.src = imageUrl;
    img.alt = '사이트 미리보기';
    img.onerror = () => img.remove();
    card.append(img);
  }

  const body = el('div');
  body.className = 'body';
  body.append(el('h2', data.title || new URL(url).hostname));
  if (data.description) body.append(el('p', data.description));

  const link = el('a', url);
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  body.append(link);

  card.append(body);
  list.prepend(card);
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const url = normalizeUrl(input.value);
  if (!url) {
    statusText.textContent = '올바른 사이트 주소를 입력해 주세요.';
    return;
  }

  button.disabled = true;
  statusText.textContent = '미리보기를 불러오는 중…';
  try {
    addCard(url, await fetchPreview(url));
    statusText.textContent = '';
  } catch (error) {
    addCard(url); // 실패해도 링크는 보여 줌
    statusText.textContent = error.message;
  } finally {
    button.disabled = false;
    input.value = '';
  }
});
