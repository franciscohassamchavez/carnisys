const HttpError = require('./HttpError');

function validarId(idAntesConvertir) {
  const id = Number(idAntesConvertir);

  if (id <= 0 || !Number.isInteger(id)) {
    throw new HttpError(400, 'Valor invalido en id');
  }

  return id;
}

module.exports = validarId;
