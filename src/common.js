// функция форматирования числа
export function formatItem(value) {
    //console.log('from format value ',value)
  if (value === null || value === undefined) { return ''; }
  const nvalue = Number(value)
  //console.log('from format nvalue ',nvalue)
  if (isNaN(nvalue)) return value
  if (typeof nvalue === 'number') {
    return new Intl.NumberFormat('ru-Ru', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(nvalue);
  }
  return value;
}


// функция по отправке данных на сервер
export async function submitJSON(apiRoute, method, id, data) {
  
  
  try {
    const response = await fetch(apiRoute, {
      method: method,
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ id:id, data:data })
    })
    if (!response.ok) {
      throw new Error(`Ошибка: ${response.status}`)
    }
    const result = await response.json()
    return result

  } catch (e) {
    const result = {'error':e.message, 'success':false}; 
    
    console.error('Ошибка обновления:', e);
    return result;
  }

  
}

// Возвращает имя класса строки таблицы, в зависимости от секции (отдела)
export function rowClass(rawData) {
    const clN = 'section'+rawData.lsection??0
    return clN
    
    
}